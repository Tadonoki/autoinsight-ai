import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { parseCSV } from "@/lib/csv/parse-csv";
import { inspectDataset } from "@/lib/csv/inspect-dataset";
import { analyzeDataset as analyzeDatasetWithAI } from "@/lib/ai/analyze-dataset";
import {
  createDashboardRecord,
  updateDashboardStatus,
  saveDatasetRecord,
  saveColumnRecords,
  saveAIDashboardConfig,
  uploadCSVToStorage,
} from "@/lib/supabase/db";

export const maxDuration = 120;
export const runtime = "nodejs";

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

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    // Validate file exists
    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file uploaded" },
        { status: 400 }
      );
    }

    // Validate file type
    if (!file.name.endsWith(".csv")) {
      return NextResponse.json(
        { success: false, error: "Only CSV files are supported" },
        { status: 400 }
      );
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, error: "File size exceeds 5MB limit" },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { success: false, error: "File is empty" },
        { status: 400 }
      );
    }

    // Get authenticated user
    const userId = await getUserFromSession();

    // Step 1: Parse CSV
    console.log(`[analyze-csv] Starting analysis for file: ${file.name} (${formatFileSize(file.size)})${userId ? ` by user: ${userId}` : ""}`);
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const fileContent = fileBuffer.toString("utf-8");

    const parseResult = await parseCSV(fileContent);
    console.log(`[analyze-csv] CSV parsed: ${parseResult.rows.length} rows, ${parseResult.headers.length} columns`);

    // Step 2: Inspect dataset
    const inspection = inspectDataset(parseResult);
    console.log(`[analyze-csv] Dataset inspected: quality=${inspection.qualityScore}, missing=${inspection.totalMissingValues}, duplicates=${inspection.duplicateRows}`);

    // Step 3: Create initial dashboard record
    const dashboard = await createDashboardRecord(
      `Dashboard - ${file.name}`,
      `AI-generated dashboard for ${file.name}`,
      "generic",
      file.name,
      file.size,
      inspection.rowCount,
      inspection.columnCount,
      "processing",
      userId
    );

    const dashboardId = dashboard.id;
    console.log(`[analyze-csv] Dashboard record created: ${dashboardId}`);

    try {
      // Step 4: Upload CSV to Supabase Storage
      console.log(`[analyze-csv] Uploading CSV to Supabase Storage...`);
      const storagePath = await uploadCSVToStorage(dashboardId, file);
      console.log(`[analyze-csv] CSV uploaded to: ${storagePath}`);

      // Step 5: Save dataset metadata
      console.log(`[analyze-csv] Saving dataset metadata...`);
      const datasetRecord = await saveDatasetRecord(
        dashboardId,
        file.name,
        file.size,
        inspection,
        storagePath
      );
      console.log(`[analyze-csv] Dataset record saved: ${datasetRecord.id}`);

      // Step 6: Save column metadata
      console.log(`[analyze-csv] Saving column metadata...`);
      await saveColumnRecords(datasetRecord.id, inspection.columns);
      console.log(`[analyze-csv] Column metadata saved: ${inspection.columns.length} columns`);

      // Step 7: Update status to "uploaded"
      await updateDashboardStatus(dashboardId, "uploaded");
      console.log(`[analyze-csv] Dashboard status updated to: uploaded`);

      // Step 8: Send to AI for analysis
      console.log(`[analyze-csv] Sending dataset to AI for analysis...`);
      // Use allRows from parseResult for data aggregation in the fallback generator
      const allRows = parseResult.rows;
      const aiResult = await analyzeDatasetWithAI(inspection, allRows);
      console.log(`[analyze-csv] AI analysis complete: ${aiResult.dashboard_title} (${aiResult.dataset_type})`);
      console.log(`[analyze-csv] AI returned: ${aiResult.kpis.length} KPIs, ${aiResult.charts.length} charts, ${aiResult.insights.length} insights, ${aiResult.recommendations.length} recommendations`);

      // Step 9: Save AI dashboard config (best effort — continue even if Supabase save fails)
      try {
        console.log(`[analyze-csv] Saving AI dashboard config to Supabase...`);
        await saveAIDashboardConfig(dashboardId, aiResult);
        console.log(`[analyze-csv] AI dashboard config saved successfully`);
      } catch (saveError) {
        console.warn(`[analyze-csv] Failed to save AI config to Supabase but continuing: ${saveError instanceof Error ? saveError.message : saveError}`);
      }

      // Step 10: Update dashboard status to "completed" with AI results
      await updateDashboardStatus(
        dashboardId,
        "completed",
        aiResult.dashboard_title,
        `AI-generated dashboard for ${file.name} — ${aiResult.dataset_type}`,
        aiResult.dataset_type
      );
      console.log(`[analyze-csv] Dashboard status updated to: completed`);

      // Return success response
      return NextResponse.json({
        success: true,
        dashboardId,
        dashboard: {
          id: dashboardId,
          title: aiResult.dashboard_title,
          description: `AI-generated dashboard for ${file.name} — ${aiResult.dataset_type}`,
          datasetType: aiResult.dataset_type,
          kpis: aiResult.kpis,
          charts: aiResult.charts,
          insights: aiResult.insights,
          recommendations: aiResult.recommendations,
          summary: {
            fileName: file.name,
            fileSize: formatFileSize(file.size),
            rowCount: inspection.rowCount,
            columnCount: inspection.columnCount,
            columns: inspection.columns,
            dataQuality: {
              qualityScore: inspection.qualityScore,
              duplicateRows: inspection.duplicateRows,
              totalMissingValues: inspection.totalMissingValues,
              issues: inspection.issues,
              recommendations: inspection.recommendations,
            },
          },
          createdAt: new Date().toISOString(),
          status: "completed",
        },
      });
    } catch (processingError) {
      console.error(`[analyze-csv] Processing error:`, processingError);
      // Mark dashboard as failed
      await updateDashboardStatus(dashboardId, "failed").catch(() => {});

      const errorMessage =
        processingError instanceof Error
          ? processingError.message
          : "Unknown processing error";

      return NextResponse.json(
        {
          success: false,
          error: errorMessage,
          dashboardId,
        },
        { status: 500 }
      );
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    console.error(`[analyze-csv] Top-level error:`, error);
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
  return `${(bytes / 1024).toFixed(1)} KB`;
}