export interface DatasetColumn {
  id: string;
  name: string;
  detectedType: "number" | "date" | "category" | "text" | "identifier" | "boolean";
  missingCount: number;
  uniqueCount: number;
  sampleValues: string[];
  min?: number;
  max?: number;
}

export interface DataQualityReport {
  qualityScore: number;
  duplicateRows: number;
  totalMissingValues: number;
  issues: string[];
  recommendations: string[];
}

export interface KPI {
  id: string;
  title: string;
  value: number;
  format: "currency" | "number" | "percentage" | "string";
  prefix?: string;
  suffix?: string;
  description: string;
  change?: number;
  trend?: "up" | "down" | "neutral";
}

export interface ChartConfig {
  id: string;
  type: "line" | "bar" | "pie" | "area" | "donut" | "scatter" | "horizontal_bar" | "stacked_bar" | "heatmap" | "table_summary";
  title: string;
  description?: string;
  xColumn: string;
  yColumn: string;
  aggregation: "sum" | "avg" | "count" | "none";
  data: { name: string; value: number; [key: string]: string | number }[];
  colors?: string[];
  groupBy?: string;
  subCategories?: string[];
}

export interface AIInsight {
  id: string;
  type: "summary" | "trend" | "anomaly" | "recommendation" | "data_quality";
  title: string;
  content: string;
  confidence: "low" | "medium" | "high";
}

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
}

export interface DatasetSummary {
  fileName: string;
  rowCount: number;
  columnCount: number;
  fileSize: string;
  datasetType: string;
  columns: DatasetColumn[];
  dataQuality: DataQualityReport;
}

export interface DashboardData {
  id: string;
  title: string;
  description: string;
  datasetType: string;
  summary: DatasetSummary;
  kpis: KPI[];
  charts: ChartConfig[];
  insights: AIInsight[];
  recommendations: Recommendation[];
  createdAt: string;
  status: "completed" | "processing" | "failed" | "uploaded";
}

export interface DatasetHistoryItem {
  id: string;
  fileName: string;
  rowCount: number;
  columnCount: number;
  datasetType: string;
  status: "completed" | "processing" | "failed" | "uploaded";
  createdAt: string;
  dashboardTitle: string;
}