import { createAdminClient } from "./admin";
import { DatasetInspection } from "@/lib/csv/inspect-dataset";
import { AIAnalysisResult } from "@/lib/ai/analyze-dataset";

export type DashboardStatus = "completed" | "processing" | "failed" | "uploaded";

export interface SavedDashboard {
  id: string;
  title: string;
  description: string;
  dataset_type: string;
  status: DashboardStatus;
  created_at: string;
  file_name: string;
  file_size: number;
  row_count: number;
  column_count: number;
  user_id?: string;
}

export interface SavedDataset {
  id: string;
  dashboard_id: string;
  file_name: string;
  file_size: number;
  row_count: number;
  column_count: number;
  total_missing_values: number;
  duplicate_rows: number;
  quality_score: number;
  storage_path: string;
  created_at: string;
}

export async function createDashboardRecord(
  title: string,
  description: string,
  datasetType: string,
  fileName: string,
  fileSize: number,
  rowCount: number,
  columnCount: number,
  status: DashboardStatus = "processing",
  userId?: string
): Promise<SavedDashboard> {
  const supabase = createAdminClient();

  const insertData: Record<string, any> = {
    title,
    description: description || `AI-generated dashboard for ${fileName}`,
    dataset_type: datasetType,
    status,
    file_name: fileName,
    file_size: fileSize,
    row_count: rowCount,
    column_count: columnCount,
  };

  if (userId) {
    insertData.user_id = userId;
  }

  const { data, error } = await supabase
    .from("dashboard_results")
    .insert(insertData)
    .select("id, title, description, dataset_type, status, created_at, file_name, file_size, row_count, column_count, user_id")
    .single();

  if (error) {
    throw new Error(`Failed to create dashboard record: ${error.message}`);
  }

  return data;
}

export async function updateDashboardStatus(
  dashboardId: string,
  status: DashboardStatus,
  title?: string,
  description?: string,
  datasetType?: string
): Promise<void> {
  const supabase = createAdminClient();

  const updates: Record<string, any> = { status };

  if (title) updates.title = title;
  if (description) updates.description = description;
  if (datasetType) updates.dataset_type = datasetType;

  const { error } = await supabase
    .from("dashboard_results")
    .update(updates)
    .eq("id", dashboardId);

  if (error) {
    throw new Error(`Failed to update dashboard status: ${error.message}`);
  }
}

export async function saveDatasetRecord(
  dashboardId: string,
  fileName: string,
  fileSize: number,
  inspection: DatasetInspection,
  storagePath: string
): Promise<SavedDataset> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("datasets")
    .insert({
      dashboard_id: dashboardId,
      file_name: fileName,
      file_size: fileSize,
      row_count: inspection.rowCount,
      column_count: inspection.columnCount,
      total_missing_values: inspection.totalMissingValues,
      duplicate_rows: inspection.duplicateRows,
      quality_score: inspection.qualityScore,
      storage_path: storagePath,
    })
    .select("id, dashboard_id, file_name, file_size, row_count, column_count, total_missing_values, duplicate_rows, quality_score, storage_path, created_at")
    .single();

  if (error) {
    throw new Error(`Failed to save dataset record: ${error.message}`);
  }

  return data;
}

export async function saveColumnRecords(
  datasetId: string,
  columns: DatasetInspection["columns"]
): Promise<void> {
  const supabase = createAdminClient();

  const columnRecords = columns.map((col) => ({
    dataset_id: datasetId,
    name: col.name,
    detected_type: col.detectedType,
    missing_count: col.missingCount,
    unique_count: col.uniqueCount,
    sample_values: col.sampleValues,
    min_value: col.min ?? null,
    max_value: col.max ?? null,
    avg_value: col.avg ?? null,
  }));

  const { error } = await supabase
    .from("dataset_columns")
    .insert(columnRecords);

  if (error) {
    throw new Error(`Failed to save column records: ${error.message}`);
  }
}

export async function saveAIDashboardConfig(
  dashboardId: string,
  analysis: AIAnalysisResult
): Promise<void> {
  const supabase = createAdminClient();

  // Save AI config
  const { error: configError } = await supabase
    .from("ai_dashboard_configs")
    .insert({
      dashboard_id: dashboardId,
      dashboard_title: analysis.dashboard_title,
      dataset_type: analysis.dataset_type,
      kpi_config: analysis.kpis,
      chart_config: analysis.charts,
      insight_config: analysis.insights,
      recommendation_config: analysis.recommendations,
    });

  if (configError) {
    throw new Error(`Failed to save AI dashboard config: ${configError.message}`);
  }

  // Save each insight
  if (analysis.insights.length > 0) {
    const insightRecords = analysis.insights.map((insight, index) => ({
      dashboard_id: dashboardId,
      title: insight.title,
      description: insight.description,
      severity: insight.severity,
      sort_order: index,
    }));

    const { error: insightError } = await supabase
      .from("ai_insights")
      .insert(insightRecords);

    if (insightError) {
      throw new Error(`Failed to save insight records: ${insightError.message}`);
    }
  }
}

export async function getDashboardById(
  dashboardId: string,
  userId?: string
): Promise<{
  dashboard: SavedDashboard;
  dataset: SavedDataset & { columns: any[] };
  config: any;
  insights: any[];
} | null> {
  const supabase = createAdminClient();

  // Get dashboard
  let dashboardQuery = supabase
    .from("dashboard_results")
    .select("*")
    .eq("id", dashboardId);

  // If userId provided, scope to that user
  if (userId) {
    dashboardQuery = dashboardQuery.eq("user_id", userId);
  }

  const { data: dashboard, error: dashboardError } = await dashboardQuery.single();

  if (dashboardError || !dashboard) return null;

  // Get dataset
  const { data: dataset, error: datasetError } = await supabase
    .from("datasets")
    .select("*")
    .eq("dashboard_id", dashboardId)
    .single();

  if (datasetError || !dataset) return null;

  // Get columns
  const { data: columns } = await supabase
    .from("dataset_columns")
    .select("*")
    .eq("dataset_id", dataset.id);

  // Get AI config
  const { data: config } = await supabase
    .from("ai_dashboard_configs")
    .select("*")
    .eq("dashboard_id", dashboardId)
    .single();

  // Get insights
  const { data: insights } = await supabase
    .from("ai_insights")
    .select("*")
    .eq("dashboard_id", dashboardId)
    .order("sort_order", { ascending: true });

  return {
    dashboard,
    dataset: { ...dataset, columns: columns || [] },
    config,
    insights: insights || [],
  };
}

export async function getDashboardHistory(userId?: string): Promise<SavedDashboard[]> {
  const supabase = createAdminClient();

  let query = supabase
    .from("dashboard_results")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  // If userId provided, scope to that user
  if (userId) {
    query = query.eq("user_id", userId);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to fetch dashboard history: ${error.message}`);
  }

  return data || [];
}

export async function uploadCSVToStorage(
  dashboardId: string,
  file: File
): Promise<string> {
  const supabase = createAdminClient();

  const filePath = `${dashboardId}/${file.name}`;

  const { error } = await supabase.storage
    .from("csv-uploads")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: true,
    });

  if (error) {
    throw new Error(`Failed to upload CSV to storage: ${error.message}`);
  }

  return filePath;
}