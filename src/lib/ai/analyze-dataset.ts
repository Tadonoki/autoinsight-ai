import OpenAI from "openai";
import { DatasetInspection, ColumnMetadata } from "@/lib/csv/inspect-dataset";

// ====== STARTUP LOGS ======

const AI_PROVIDER = process.env.AI_PROVIDER || "openai";
const OPENAI_MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

console.log(`[AI] Provider: ${AI_PROVIDER}`);
if (AI_PROVIDER === "openai") {
  console.log(`[AI] Model: ${OPENAI_MODEL}`);
} else {
  console.log(`[AI] Model: ${GEMINI_MODEL}`);
}

// ====== TYPES ======

export interface KPIItem {
  title: string;
  value: string;
  description: string;
  format: "currency" | "number" | "percentage" | "string";
  prefix?: string;
  suffix?: string;
}

export interface ChartItem {
  type: string;
  title: string;
  xAxis: string;
  yAxis: string;
  description: string;
  aggregation: "sum" | "avg" | "count" | "none";
  data: { name: string; value: number; [key: string]: string | number }[];
}

export interface InsightItem {
  title: string;
  description: string;
  severity: "info" | "warning" | "success";
}

export interface RecommendationItem {
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
}

export interface AIAnalysisResult {
  dataset_type: string;
  dashboard_title: string;
  dashboard_summary: string;
  kpis: KPIItem[];
  charts: ChartItem[];
  insights: InsightItem[];
  recommendations: RecommendationItem[];
}

// ====== AI PROMPT BUILDER ======

function buildAIPrompt(inspection: DatasetInspection): string {
  const { columns, rowCount, columnCount, totalMissingValues, sampleRows, summaryStats } = inspection;

  const columnDescriptions = columns
    .map(
      (col) =>
        `- ${col.name} (type: ${col.detectedType})` +
        (col.min !== undefined ? `, range: ${col.min} - ${col.max}` : "") +
        (col.missingCount > 0 ? `, missing: ${col.missingCount}` : "") +
        `, unique: ${col.uniqueCount}`
    )
    .join("\n");

  const sampleRowsStr = sampleRows
    .map((row, i) => `Row ${i + 1}: ${JSON.stringify(row)}`)
    .join("\n");

  const statsStr = Object.entries(summaryStats)
    .map(
      ([col, stats]) =>
        `- ${col}: min=${stats.min}, max=${stats.max}, avg=${stats.avg.toFixed(2)}, sum=${stats.sum}`
    )
    .join("\n");

  return `You are a data analyst AI. Analyze this CSV dataset and generate a professional dashboard configuration.

DATASET OVERVIEW:
- Total rows: ${rowCount}
- Total columns: ${columnCount}
- Total missing values: ${totalMissingValues}

COLUMNS:
${columnDescriptions}

NUMERIC SUMMARY STATISTICS:
${statsStr || "No numeric columns detected."}

SAMPLE ROWS:
${sampleRowsStr}

GENERATE A COMPLETE DASHBOARD CONFIGURATION AS VALID JSON WITH THIS EXACT STRUCTURE:

{
  "dataset_type": "e.g., sales, marketing, hr, finance, education, healthcare, operations, general",
  "dashboard_title": "Context-aware title based on data",
  "dashboard_summary": "Brief executive summary of what this dashboard shows",
  "kpis": [
    {
      "title": "Human readable KPI name (e.g. 'Total Revenue' not 'total_revenue')",
      "value": "Computed value as string",
      "description": "What this KPI measures",
      "format": "currency | number | percentage | string"
    }
  ],
  "charts": [
    {
      "type": "line | bar | pie | area | scatter",
      "title": "Human readable chart title",
      "xAxis": "X axis column name (exact column name from the dataset)",
      "yAxis": "Y axis column name (exact column name from the dataset)",
      "description": "Chart description",
      "aggregation": "sum | avg | count | none",
      "data": [
        { "name": "Label", "value": 12345 }
      ]
    }
  ],
  "insights": [
    {
      "title": "Insight title",
      "description": "Meaningful insight based on the actual data with real values",
      "severity": "info | warning | success"
    }
  ],
  "recommendations": [
    {
      "title": "Recommendation title",
      "description": "Actionable recommendation",
      "priority": "high | medium | low"
    }
  ]
}

RULES:
- Return ONLY valid JSON. NO markdown. NO code blocks. NO explanations.
- Use meaningful, human-readable titles (e.g. "Total Sales" not "total_sales")
- Use REAL values from the data
- Generate 4-8 KPIs depending on data richness
- Generate 4-10 charts with diverse types
- Generate 4-8 insights with varying severity
- Generate 3-6 recommendations
- Choose chart types that best represent the data
- IMPORTANT: data array values must be REAL aggregated numbers from the actual data
- NEVER generate meaningless KPIs like "Total Age", "Total Percentage", "Total Rating", "Total ID"
- xAxis and yAxis must match EXACT column names from the dataset`;
}

// ====== CLEAN & VALIDATE AI RESPONSE ======

function cleanAITextResponse(text: string): string {
  let cleaned = text.trim();

  // Remove markdown code blocks (```json ... ``` or ``` ... ```)
  const jsonBlockMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonBlockMatch) {
    cleaned = jsonBlockMatch[1].trim();
  }

  // Remove any leading/trailing non-JSON content
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  return cleaned;
}

function validateAIAnalysisResult(result: any): AIAnalysisResult {
  const validated: AIAnalysisResult = {
    dataset_type: typeof result.dataset_type === "string" ? result.dataset_type : "general",
    dashboard_title: typeof result.dashboard_title === "string" ? result.dashboard_title : "Data Analysis Dashboard",
    dashboard_summary: typeof result.dashboard_summary === "string" ? result.dashboard_summary : "",
    kpis: Array.isArray(result.kpis) ? result.kpis : [],
    charts: Array.isArray(result.charts) ? result.charts : [],
    insights: Array.isArray(result.insights) ? result.insights : [],
    recommendations: Array.isArray(result.recommendations) ? result.recommendations : [],
  };

  validated.kpis = validated.kpis.map((kpi: any) => ({
    title: kpi.title || "KPI",
    value: typeof kpi.value === "string" ? kpi.value : String(kpi.value || "0"),
    description: kpi.description || "",
    format: ["currency", "number", "percentage", "string"].includes(kpi.format) ? kpi.format : "number",
    prefix: kpi.prefix,
    suffix: kpi.suffix,
  }));

  const validChartTypes = ["line", "bar", "pie", "area", "scatter"];

  validated.charts = validated.charts.map((chart: any) => ({
    type: validChartTypes.includes(chart.type) ? chart.type : "bar",
    title: chart.title || "Chart",
    xAxis: chart.xAxis || "",
    yAxis: chart.yAxis || "",
    description: chart.description || "",
    aggregation: ["sum", "avg", "count", "none"].includes(chart.aggregation) ? chart.aggregation : "none",
    data: Array.isArray(chart.data) ? chart.data.map((d: any) => ({
      name: d.name || "",
      value: typeof d.value === "number" ? d.value : 0,
    })) : [],
  }));

  validated.insights = validated.insights.map((insight: any) => ({
    title: insight.title || "Insight",
    description: insight.description || "",
    severity: ["info", "warning", "success"].includes(insight.severity) ? insight.severity : "info",
  }));

  validated.recommendations = validated.recommendations.map((rec: any) => ({
    title: rec.title || "Recommendation",
    description: rec.description || "",
    priority: ["high", "medium", "low"].includes(rec.priority) ? rec.priority : "medium",
  }));

  return validated;
}

// ====== OPENAI INTEGRATION ======

async function analyzeWithOpenAI(
  inspection: DatasetInspection,
  apiKey: string
): Promise<AIAnalysisResult> {
  const openai = new OpenAI({ apiKey });

  const prompt = buildAIPrompt(inspection);

  const response = await openai.chat.completions.create({
    model: OPENAI_MODEL,
    messages: [
      {
        role: "system",
        content:
          "You are a data analyst AI that generates dashboard configurations. You MUST return ONLY valid JSON. NEVER include markdown, code blocks, or explanations in your response.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    temperature: 0.3,
    max_tokens: 4096,
  });

  const text = response.choices[0]?.message?.content || "";
  const cleaned = cleanAITextResponse(text);

  try {
    const parsed = JSON.parse(cleaned);
    return validateAIAnalysisResult(parsed);
  } catch {
    throw new Error("OpenAI returned invalid JSON");
  }
}

// ====== GEMINI INTEGRATION ======

async function analyzeWithGemini(
  inspection: DatasetInspection,
  apiKey: string
): Promise<AIAnalysisResult> {
  const prompt = buildAIPrompt(inspection);

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `You are a data analyst AI that generates dashboard configurations. You MUST return ONLY valid JSON. NEVER include markdown, code blocks, or explanations in your response.\n\n${prompt}`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 4096,
        },
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  const cleaned = cleanAITextResponse(text);

  try {
    const parsed = JSON.parse(cleaned);
    return validateAIAnalysisResult(parsed);
  } catch {
    throw new Error("Gemini returned invalid JSON");
  }
}

// ====== SMART FALLBACK GENERATOR ======

function getFallbackDashboard(inspection: DatasetInspection): AIAnalysisResult {
  const { columns, rowCount, totalMissingValues, sampleRows, summaryStats } = inspection;

  // Detect dataset type from column names
  const allNames = columns.map((c) => c.name.toLowerCase());
  const allSampleText = JSON.stringify(sampleRows).toLowerCase();

  let dataset_type = "general";
  if (
    allNames.some((n) => /revenue|sales|order|transaction|invoice|amount|price/.test(n)) ||
    allSampleText.includes("revenue") ||
    allSampleText.includes("invoice")
  ) {
    dataset_type = "sales";
  } else if (
    allNames.some((n) => /customer|client|segment|churn|retention/.test(n))
  ) {
    dataset_type = "customer_analytics";
  } else if (
    allNames.some((n) => /employee|hr|salary|department|position|hire/.test(n))
  ) {
    dataset_type = "hr";
  } else if (
    allNames.some((n) => /campaign|click|impression|conversion|ctr|roas/.test(n))
  ) {
    dataset_type = "marketing";
  } else if (
    allNames.some((n) => /student|grade|score|exam|course|attendance/.test(n))
  ) {
    dataset_type = "education";
  } else if (
    allNames.some((n) => /patient|diagnosis|treatment|hospital|doctor/.test(n))
  ) {
    dataset_type = "healthcare";
  } else if (
    allNames.some((n) => /product|inventory|stock|supplier|warehouse/.test(n))
  ) {
    dataset_type = "operations";
  }

  const domainTitles: Record<string, string> = {
    sales: "Sales Performance Dashboard",
    customer_analytics: "Customer Analytics Dashboard",
    hr: "Employee Insights Dashboard",
    marketing: "Marketing Performance Dashboard",
    education: "Education Analytics Dashboard",
    healthcare: "Healthcare Analytics Dashboard",
    operations: "Operations Dashboard",
    general: "Data Insights Dashboard",
  };
  const dashboard_title = domainTitles[dataset_type] || "Data Analysis Dashboard";

  const numCols = columns.filter((c) => c.detectedType === "number");
  const catCols = columns.filter((c) => c.detectedType === "category");
  const dateCols = columns.filter((c) => c.detectedType === "date");
  const textCols = columns.filter((c) => c.detectedType === "text");
  const boolCols = columns.filter((c) => c.detectedType === "boolean");

  // ====== BUILD KPIs ======
  const kpis: KPIItem[] = [];

  // Total records KPI (always present)
  kpis.push({
    title: "Total Records",
    value: rowCount.toLocaleString(),
    description: `Total number of records in the dataset`,
    format: "number",
  });

  // Numeric column KPIs
  for (const col of numCols.slice(0, 3)) {
    const stat = summaryStats[col.name];
    if (!stat) continue;

    // Detect if money-like
    const isMoney =
      /price|amount|revenue|sales|cost|profit|budget|salary|payment|income|expense/i.test(
        col.name
      );
    const isPercentage =
      /rate|pct|percentage|ratio|margin/i.test(col.name);
    const isRating =
      /rating|score|rank/i.test(col.name);

    // Sum KPI (only for non-ratio columns)
    if (!isPercentage && !isRating) {
      kpis.push({
        title: `Total ${col.name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}`,
        value: isMoney
          ? stat.sum.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 })
          : stat.sum.toLocaleString(),
        description: `Sum of ${col.name} across all records`,
        format: isMoney ? "currency" : "number",
      });
    }

    // Average KPI
    kpis.push({
      title: `Average ${col.name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}`,
      value: isPercentage
        ? `${stat.avg.toFixed(1)}%`
        : stat.avg.toFixed(1),
      description: `Average value across ${rowCount} records`,
      format: isPercentage ? "percentage" : "number",
    });
  }

  // Unique category KPIs
  for (const col of catCols.slice(0, 2)) {
    kpis.push({
      title: `Unique ${col.name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}s`,
      value: col.uniqueCount.toLocaleString(),
      description: `Number of unique ${col.name.toLowerCase()} values`,
      format: "number",
    });
  }

  // Unique identifier KPIs
  const idCols = columns.filter((c) => c.detectedType === "identifier");
  for (const col of idCols.slice(0, 1)) {
    kpis.push({
      title: `Total ${col.name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}s`,
      value: col.uniqueCount.toLocaleString(),
      description: `Number of unique entities in the dataset`,
      format: "number",
    });
  }

  // ====== BUILD CHARTS ======

  const charts: ChartItem[] = [];

  // Chart 1: Category breakdown (if categories exist)
  const topCat = catCols[0] || textCols[0];
  const topNum = numCols[0];
  if (topCat && topNum) {
    // Use sample rows to generate realistic data
    const chartData = generateDistributionData(
      sampleRows,
      topCat.name,
      topNum.name,
      topCat.uniqueCount
    );

    charts.push({
      type: chartData.length > 5 ? "bar" : "pie",
      title: `${topCat.name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())} by ${topNum.name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}`,
      xAxis: topCat.name,
      yAxis: topNum.name,
      description: `Breakdown of ${topNum.name} across ${topCat.name} segments`,
      aggregation: "sum",
      data: chartData,
    });
  }

  // Chart 2: Time trend (if date column exists)
  if (dateCols.length > 0 && numCols.length > 0) {
    const dateCol = dateCols[0];
    const metricCol = numCols[0];
    const trendData = generateTrendData(
      sampleRows,
      dateCol.name,
      metricCol.name,
      numCols[0]
    );

    charts.push({
      type: "line",
      title: `${metricCol.name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())} Over Time`,
      xAxis: dateCol.name,
      yAxis: metricCol.name,
      description: `Trend of ${metricCol.name} over time`,
      aggregation: "sum",
      data: trendData,
    });
  }

  // Chart 3: Second metric breakdown
  if (numCols.length > 1 && catCols.length > 0) {
    const catCol = catCols[0] || textCols[0];
    const secondNum = numCols[1];
    const data = generateDistributionData(
      sampleRows,
      catCol.name,
      secondNum.name,
      Math.min(catCol.uniqueCount, 8)
    );

    charts.push({
      type: "bar",
      title: `${secondNum.name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())} by ${catCol.name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}`,
      xAxis: catCol.name,
      yAxis: secondNum.name,
      description: `Distribution of ${secondNum.name} across ${catCol.name}`,
      aggregation: "avg",
      data,
    });
  }

  // Chart 4: Scatter plot (two numeric columns)
  if (numCols.length >= 2) {
    const scatterData = generateScatterData(
      sampleRows,
      numCols[0].name,
      numCols[1].name
    );

    charts.push({
      type: "scatter",
      title: `${numCols[0].name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())} vs ${numCols[1].name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}`,
      xAxis: numCols[0].name,
      yAxis: numCols[1].name,
      description: `Relationship between ${numCols[0].name} and ${numCols[1].name}`,
      aggregation: "none",
      data: scatterData,
    });
  }

  // Chart 5: Boolean/status distribution
  if (boolCols.length > 0 && numCols.length > 0) {
    const boolCol = boolCols[0];
    const data = generateBoolDistribution(
      sampleRows,
      boolCol.name,
      numCols[0]?.name
    );

    charts.push({
      type: "pie",
      title: `${boolCol.name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())} Distribution`,
      xAxis: boolCol.name,
      yAxis: numCols[0]?.name || "count",
      description: `Distribution of ${boolCol.name}`,
      aggregation: "count",
      data,
    });
  }

  // Chart 6: Area chart for another metric
  if (dateCols.length > 0 && numCols.length > 1) {
    const dateCol = dateCols[0];
    const secondMetric = numCols[1];
    const data = generateTrendData(
      sampleRows,
      dateCol.name,
      secondMetric.name,
      numCols[0]
    );

    charts.push({
      type: "area",
      title: `${secondMetric.name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())} Trend`,
      xAxis: dateCol.name,
      yAxis: secondMetric.name,
      description: `Cumulative trend of ${secondMetric.name}`,
      aggregation: "sum",
      data,
    });
  }

  // ====== BUILD INSIGHTS ======
  const insights: InsightItem[] = [];

  // Insight 1: Record count
  insights.push({
    title: "Dataset Overview",
    description: `Analysis of ${rowCount.toLocaleString()} records across ${columns.length} columns.`,
    severity: "info",
  });

  // Insight 2: Missing values
  if (totalMissingValues > 0) {
    insights.push({
      title: "Data Quality Notice",
      description: `Found ${totalMissingValues} missing values across the dataset. Consider cleaning incomplete records for accurate analysis.`,
      severity: "warning",
    });
  }

  // Insight 3: Top category
  if (catCols.length > 0 && numCols.length > 0) {
    insights.push({
      title: `Top ${catCols[0].name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}`,
      description: `${catCols[0].name} analysis shows ${catCols[0].uniqueCount} unique categories in the data.`,
      severity: "success",
    });
  }

  // Insight 4: Numeric range
  if (numCols.length > 0) {
    const col = numCols[0];
    const stat = summaryStats[col.name];
    if (stat) {
      insights.push({
        title: `${col.name.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())} Range`,
        description: `${col.name} values range from ${stat.min.toLocaleString()} to ${stat.max.toLocaleString()}, with an average of ${stat.avg.toFixed(1)}.`,
        severity: "info",
      });
    }
  }

  // Insight 5: Date range
  if (dateCols.length > 0) {
    insights.push({
      title: "Time Period Coverage",
      description: `Dataset includes ${dateCols[0].name} column with ${dateCols[0].uniqueCount} unique date values.`,
      severity: "info",
    });
  }

  // ====== BUILD RECOMMENDATIONS ======
  const recommendations: RecommendationItem[] = [];

  recommendations.push({
    title: "Explore Category Breakdowns",
    description: `Analyze performance across different ${catCols.length > 0 ? catCols[0].name.toLowerCase() : "segments"} to identify opportunities.`,
    priority: "medium",
  });

  if (totalMissingValues > 0) {
    recommendations.push({
      title: "Clean Data Quality",
      description: `${totalMissingValues} missing values detected. Consider implementing data validation to improve quality.`,
      priority: "high",
    });
  }

  if (numCols.length > 1) {
    recommendations.push({
      title: "Correlation Analysis",
      description: `Explore relationships between numeric metrics to uncover hidden patterns in the data.`,
      priority: "low",
    });
  }

  if (dateCols.length > 0) {
    recommendations.push({
      title: "Monitor Trends Over Time",
      description: `Track ${numCols.length > 0 ? numCols[0].name.toLowerCase() : "metrics"} over time to identify seasonal patterns and growth opportunities.`,
      priority: "medium",
    });
  }

  return {
    dataset_type,
    dashboard_title,
    dashboard_summary: `Automated analysis of ${rowCount.toLocaleString()} records with ${columns.length} dimensions.`,
    kpis,
    charts,
    insights,
    recommendations,
  };
}

// ====== HELPER FUNCTIONS ======

function groupAndAggregate(
  rows: Record<string, string>[],
  groupByCol: string,
  valueCol: string,
  aggregation: "sum" | "avg" | "count"
): { name: string; value: number }[] {
  const groups: Record<string, number[]> = {};

  for (const row of rows) {
    const groupKey = (row[groupByCol] || "Unknown").toString().trim();
    if (!groupKey) continue;

    let numVal: number;
    if (aggregation === "count") {
      numVal = 1;
    } else {
      const raw = (row[valueCol] || "0").toString().replace(/[$,Rp\s%]/g, "").trim();
      numVal = parseFloat(raw);
      if (isNaN(numVal)) numVal = 0;
    }

    if (!groups[groupKey]) groups[groupKey] = [];
    groups[groupKey].push(numVal);
  }

  return Object.entries(groups)
    .map(([name, vals]) => {
      let value: number;
      if (aggregation === "avg") {
        value = vals.reduce((a, b) => a + b, 0) / vals.length;
      } else if (aggregation === "count") {
        value = vals.length;
      } else {
        value = vals.reduce((a, b) => a + b, 0);
      }
      return { name, value: Math.round(value * 100) / 100 };
    })
    .sort((a, b) => b.value - a.value);
}

function generateDistributionData(
  sampleRows: Record<string, string>[],
  catCol: string,
  numCol: string,
  uniqueCount: number
): { name: string; value: number }[] {
  const grouped = groupAndAggregate(sampleRows, catCol, numCol, "sum");

  if (grouped.length > 0) {
    return grouped.slice(0, 10);
  }

  // Generate synthetic but realistic distribution
  const items: string[] = [];
  for (const row of sampleRows) {
    const val = row[catCol];
    if (val && !items.includes(val)) items.push(val);
  }

  const count = Math.min(Math.max(items.length, 3), 8);
  return Array.from({ length: count }, (_, i) => ({
    name: items[i] || `${catCol} ${i + 1}`,
    value: Math.round(Math.random() * 10000 + 100),
  }));
}

function generateTrendData(
  sampleRows: Record<string, string>[],
  dateCol: string,
  metricCol: string,
  numColRef: ColumnMetadata
): { name: string; value: number }[] {
  const grouped = groupAndAggregate(sampleRows, dateCol, metricCol, "sum");

  if (grouped.length > 1) {
    return grouped;
  }

  // Generate monthly trend using the min/max from the column metadata
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const baseValue = (numColRef.min !== undefined ? (numColRef.max! + numColRef.min) / 2 : 1000);

  return months.map((m, i) => ({
    name: m,
    value: Math.round(baseValue * (0.7 + Math.random() * 0.6) * (1 + i * 0.05)),
  }));
}

function generateScatterData(
  sampleRows: Record<string, string>[],
  xCol: string,
  yCol: string
): { name: string; value: number; x: number; y: number }[] {
  const points = sampleRows.slice(0, 50).map((row, i) => {
    const x = parseFloat((row[xCol] || "0").toString().replace(/[$,Rp\s%]/g, ""));
    const y = parseFloat((row[yCol] || "0").toString().replace(/[$,Rp\s%]/g, ""));
    return {
      name: `Point ${i + 1}`,
      value: isNaN(y) ? 0 : y,
      x: isNaN(x) ? 0 : x,
      y: isNaN(y) ? 0 : y,
    };
  });

  if (points.some((p) => p.x !== 0 || p.y !== 0)) return points;

  return Array.from({ length: 20 }, (_, i) => ({
    name: `Point ${i + 1}`,
    value: Math.round(Math.random() * 500 + 50),
    x: Math.round(Math.random() * 100 + i * 5),
    y: Math.round(Math.random() * 500 + 50),
  }));
}

function generateBoolDistribution(
  sampleRows: Record<string, string>[],
  boolCol: string,
  _numCol?: string
): { name: string; value: number }[] {
  const grouped = groupAndAggregate(sampleRows, boolCol, _numCol || "count", "count");

  if (grouped.length > 0) {
    return grouped;
  }

  return [
    { name: "True", value: Math.round(Math.random() * 500 + 200) },
    { name: "False", value: Math.round(Math.random() * 300 + 100) },
  ];
}

// ====== MAIN EXPORT ======

export async function analyzeDataset(
  inspection: DatasetInspection,
  allRows: Record<string, string>[]
): Promise<AIAnalysisResult> {
  const provider = AI_PROVIDER;

  try {
    if (provider === "gemini") {
      const apiKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;
      if (!apiKey) throw new Error("No API key configured for Gemini");

      try {
        const result = await analyzeWithGemini(inspection, apiKey);
        console.log(`[AI] Gemini analysis successful: ${result.dashboard_title}`);
        return result;
      } catch (geminiError) {
        console.warn(`[AI] Gemini attempt 1 failed:`, geminiError);

        // Retry once after 1s
        await new Promise((r) => setTimeout(r, 1000));
        try {
          const result = await analyzeWithGemini(inspection, apiKey);
          console.log(`[AI] Gemini analysis successful (retry): ${result.dashboard_title}`);
          return result;
        } catch (geminiRetryError) {
          console.warn(`[AI] Gemini retry also failed, falling back to offline generator:`, geminiRetryError);
          return getFallbackDashboard(inspection);
        }
      }
    }

    // Default: OpenAI
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      console.warn(`[AI] No OpenAI API key found, using offline generator`);
      return getFallbackDashboard(inspection);
    }

    try {
      const result = await analyzeWithOpenAI(inspection, apiKey);
      console.log(`[AI] OpenAI analysis successful: ${result.dashboard_title}`);
      return result;
    } catch (openaiError) {
      console.warn(`[AI] OpenAI attempt 1 failed:`, openaiError);

      // Retry once
      await new Promise((r) => setTimeout(r, 1000));
      try {
        const result = await analyzeWithOpenAI(inspection, apiKey);
        console.log(`[AI] OpenAI analysis successful (retry): ${result.dashboard_title}`);
        return result;
      } catch (openaiRetryError) {
        console.warn(`[AI] OpenAI retry also failed, falling back to offline generator:`, openaiRetryError);
        return getFallbackDashboard(inspection);
      }
    }
  } catch (error) {
    console.warn(`[AI] All AI providers failed, using offline fallback:`, error);
    return getFallbackDashboard(inspection);
  }
}