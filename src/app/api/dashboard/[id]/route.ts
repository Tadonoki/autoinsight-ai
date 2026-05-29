import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getDashboardById } from "@/lib/supabase/db";

async function getUserFromSession(): Promise<string | undefined> {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            try {
              cookieStore.set(name, value, options);
            } catch {
              // ignore
            }
          });
        },
      },
    }
  );

  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session?.user?.id;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = await getUserFromSession();

    const dashboardData = await getDashboardById(id, userId);

    if (!dashboardData) {
      return NextResponse.json(
        { success: false, error: "Dashboard not found" },
        { status: 404 }
      );
    }

    const { dashboard, dataset, config, insights } = dashboardData;

    // Map config to the expected DashboardData format
    const formattedDashboard = {
      id: dashboard.id,
      title: dashboard.title,
      description: dashboard.description,
      datasetType: dashboard.dataset_type,
      createdAt: dashboard.created_at,
      status: dashboard.status,
      summary: {
        fileName: dashboard.file_name,
        rowCount: dashboard.row_count,
        columnCount: dashboard.column_count,
        fileSize: formatFileSize(dashboard.file_size),
        datasetType: dashboard.dataset_type,
        columns: (dataset.columns || []).map((col: any) => ({
          id: col.id,
          name: col.name,
          detectedType: col.detected_type,
          missingCount: col.missing_count,
          uniqueCount: col.unique_count,
          sampleValues: col.sample_values || [],
          min: col.min_value,
          max: col.max_value,
        })),
        dataQuality: {
          qualityScore: dataset.quality_score,
          duplicateRows: dataset.duplicate_rows,
          totalMissingValues: dataset.total_missing_values,
          issues: config?.insight_config
            ? config.insight_config
                .filter((i: any) => i.severity === "warning")
                .map((i: any) => i.description)
            : [],
          recommendations: config?.recommendation_config
            ? config.recommendation_config.map((r: any) => r.description)
            : [],
        },
      },
      kpis: (config?.kpi_config || []).map((kpi: any, index: number) => ({
        id: `kpi-${index + 1}`,
        title: kpi.title,
        value: typeof kpi.value === "string" ? parseFloat(kpi.value) || 0 : kpi.value || 0,
        format: kpi.format || "number",
        prefix: kpi.prefix,
        suffix: kpi.suffix,
        description: kpi.description,
      })),
      charts: (config?.chart_config || []).map((chart: any, index: number) => ({
        id: `chart-${index + 1}`,
        type: chart.type,
        title: chart.title,
        description: chart.description,
        xColumn: chart.xAxis,
        yColumn: chart.yAxis,
        aggregation: chart.aggregation || "none",
        groupBy: chart.groupBy || undefined,
        subCategories: chart.subCategories || undefined,
        data: (chart.data || []).map((d: any) => {
          const entry: Record<string, any> = { name: d.name, value: d.value };
          // Preserve scatter data (x, y) and heatmap data (category, etc.)
          if (d.x !== undefined) entry.x = d.x;
          if (d.y !== undefined) entry.y = d.y;
          if (d.category !== undefined) entry.category = d.category;
          // Preserve sub-category values for stacked bars
          if (chart.subCategories) {
            chart.subCategories.forEach((cat: string) => {
              if (d[cat] !== undefined) entry[cat] = d[cat];
            });
          }
          return entry;
        }),
      })),
      insights: (insights || []).map((insight: any, index: number) => ({
        id: `insight-${index + 1}`,
        type: insight.severity === "success" ? "summary" : insight.severity === "warning" ? "anomaly" : "trend",
        title: insight.title,
        content: insight.description,
        confidence: insight.severity === "success" ? "high" : insight.severity === "warning" ? "medium" : "low",
      })),
      recommendations: (config?.recommendation_config || []).map((rec: any, index: number) => ({
        id: `rec-${index + 1}`,
        title: rec.title,
        description: rec.description,
        priority: rec.priority || "medium",
      })),
    };

    return NextResponse.json({
      success: true,
      dashboard: formattedDashboard,
    });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  if (bytes >= 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${bytes} B`;
}