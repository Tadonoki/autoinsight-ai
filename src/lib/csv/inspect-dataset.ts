import { ParsedCSV } from "./parse-csv";

export interface ColumnMetadata {
  name: string;
  detectedType: "number" | "date" | "category" | "text" | "identifier" | "boolean";
  missingCount: number;
  uniqueCount: number;
  sampleValues: string[];
  min?: number;
  max?: number;
  avg?: number;
}

export interface DatasetInspection {
  rowCount: number;
  columnCount: number;
  totalMissingValues: number;
  duplicateRows: number;
  qualityScore: number;
  issues: string[];
  recommendations: string[];
  columns: ColumnMetadata[];
  sampleRows: Record<string, string>[];
  summaryStats: Record<string, { min: number; max: number; avg: number; sum: number }>;
}

function detectColumnType(values: string[]): ColumnMetadata["detectedType"] {
  const nonEmpty = values.filter((v) => v !== "" && v !== undefined && v !== null);
  if (nonEmpty.length === 0) return "text";

  // Check if boolean
  const booleanValues = new Set(["true", "false", "yes", "no", "1", "0"]);
  const booleanCount = nonEmpty.filter((v) => booleanValues.has(v.toLowerCase())).length;
  if (booleanCount === nonEmpty.length && nonEmpty.length > 0) return "boolean";

  // Check if number (including decimals, negatives, commas)
  const numberCount = nonEmpty.filter((v) => {
    const cleaned = v.replace(/,/g, "").trim();
    return !isNaN(Number(cleaned)) && cleaned !== "";
  }).length;
  if (numberCount / nonEmpty.length > 0.8) return "number";

  // Check if identifier (UUID, ID pattern)
  const idPattern = /^[a-f0-9-]{20,}$|^[A-Z]{2,}\d+$|^id$/i;
  const idCount = nonEmpty.filter((v) => idPattern.test(v)).length;
  if (idCount / nonEmpty.length > 0.9 && nonEmpty.length > 5) return "identifier";

  // Check if date
  const dateCount = nonEmpty.filter((v) => {
    const d = Date.parse(v);
    if (!isNaN(d)) return true;
    // Check common date formats
    const datePatterns = [
      /^\d{1,2}\/\d{1,2}\/\d{2,4}$/,
      /^\d{4}-\d{1,2}-\d{1,2}$/,
      /^\d{1,2}-\d{1,2}-\d{4}$/,
      /^\d{4}\/\d{1,2}\/\d{1,2}$/,
    ];
    return datePatterns.some((p) => p.test(v.trim()));
  }).length;

  // Only classify as date if most values are dates
  if (dateCount / nonEmpty.length > 0.6) return "date";

  // Check if category (few unique values relative to total)
  const uniqueValues = new Set(nonEmpty.map((v) => v.toLowerCase().trim()));
  if (uniqueValues.size <= 20 && uniqueValues.size / nonEmpty.length < 0.3) return "category";

  return "text";
}

export function inspectDataset(csv: ParsedCSV): DatasetInspection {
  const { headers, rows } = csv;
  const sampleRows = rows.slice(0, 5);

  const columns: ColumnMetadata[] = headers.map((header) => {
    const values = rows.map((row) => row[header] || "");
    const nonEmpty = values.filter((v) => v !== "" && v !== undefined && v !== null);
    const missingCount = rows.length - nonEmpty.length;
    const uniqueValues = new Set(nonEmpty.map((v) => v.toLowerCase().trim()));
    const detectedType = detectColumnType(values);
    const sampleValues = [...uniqueValues].slice(0, 5);

    let min: number | undefined;
    let max: number | undefined;
    let avg: number | undefined;
    if (detectedType === "number") {
      const nums = nonEmpty.map((v) => Number(v.replace(/,/g, "").trim())).filter((n) => !isNaN(n));
      if (nums.length > 0) {
        min = Math.min(...nums);
        max = Math.max(...nums);
        avg = nums.reduce((s, v) => s + v, 0) / nums.length;
      }
    }

    return {
      name: header,
      detectedType,
      missingCount,
      uniqueCount: uniqueValues.size,
      sampleValues,
      min,
      max,
      avg,
    };
  });

  const totalMissingValues = columns.reduce((sum, col) => sum + col.missingCount, 0);

  // Generate summary stats for number columns
  const summaryStats: Record<string, { min: number; max: number; avg: number; sum: number }> = {};
  for (const col of columns) {
    if (col.detectedType === "number") {
      const values = rows
        .map((row) => Number((row[col.name] || "").replace(/,/g, "").trim()))
        .filter((n) => !isNaN(n));
      if (values.length > 0) {
        summaryStats[col.name] = {
          min: Math.min(...values),
          max: Math.max(...values),
          avg: values.reduce((s, v) => s + v, 0) / values.length,
          sum: values.reduce((s, v) => s + v, 0),
        };
      }
    }
  }

  // Detect duplicate rows
  const rowStrings = rows.map((row) => JSON.stringify(row));
  const uniqueRowStrings = new Set(rowStrings);
  const duplicateRows = rowStrings.length - uniqueRowStrings.size;

  // Generate issues and recommendations based on data quality
  const issues: string[] = [];
  const recommendations: string[] = [];

  if (totalMissingValues > 0) {
    issues.push(`Found ${totalMissingValues} missing values across ${columns.filter(c => c.missingCount > 0).length} columns`);
    recommendations.push("Consider cleaning or imputing missing values to improve analysis accuracy");
  }

  if (duplicateRows > 0) {
    issues.push(`Found ${duplicateRows} duplicate rows in the dataset`);
    recommendations.push("Remove duplicate rows to ensure accurate analysis results");
  }

  const textColumns = columns.filter(c => c.detectedType === "text");
  if (textColumns.length > 0) {
    recommendations.push(`Consider categorizing text columns like ${textColumns.slice(0, 2).map(c => c.name).join(", ")} for better analysis`);
  }

  if (columns.length < 3) {
    recommendations.push("Add more columns to enable richer dashboard visualizations");
  }

  if (columns.filter(c => c.detectedType === "number").length === 0) {
    issues.push("No numeric columns detected — dashboard may have limited chart options");
    recommendations.push("Add numeric columns (e.g., revenue, count, score) to enable chart generation");
  }

  if (columns.filter(c => c.detectedType === "date").length === 0) {
    recommendations.push("Add a date/time column to enable time-series trend analysis");
  }

  // Calculate quality score (0-100)
  const missingPenalty = rows.length > 0
    ? (totalMissingValues / (rows.length * columns.length)) * 100
    : 0;
  const duplicatePenalty = rows.length > 0
    ? (duplicateRows / rows.length) * 50
    : 0;
  const typeRichness = Math.min(
    (new Set(columns.map(c => c.detectedType)).size / 6) * 20,
    20
  );
  const rowBonus = Math.min(rows.length / 100, 10);
  const qualityScore = Math.max(
    0,
    Math.min(100, Math.round(100 - missingPenalty - duplicatePenalty + typeRichness + rowBonus))
  );

  return {
    rowCount: rows.length,
    columnCount: headers.length,
    totalMissingValues,
    duplicateRows,
    qualityScore,
    issues,
    recommendations,
    columns,
    sampleRows,
    summaryStats,
  };
}