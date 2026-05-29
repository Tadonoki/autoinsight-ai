"use client";

import React from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { DashboardData, Recommendation, ChartConfig } from "@/lib/types";

const CHART_COLORS = ["#2563EB", "#3B82F6", "#60A5FA", "#93C5FD", "#BFDBFE", "#DBEAFE"];
const PIE_COLORS = ["#2563EB", "#3B82F6", "#60A5FA", "#7C3AED", "#F59E0B", "#EF4444", "#10B981", "#8B5CF6"];

function formatTooltipValue(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return value.toLocaleString();
}

function SafeChart({ chart }: { chart: ChartConfig }) {
  // Filter invalid data entries
  const safeData = (chart.data || []).filter(
    (d) => d && typeof d.value === "number" && isFinite(d.value)
  );

  if (safeData.length === 0) {
    return (
      <div style={{ height: 280, display: "flex", alignItems: "center", justifyContent: "center", color: "#94a3b8", fontSize: 13 }}>
        No valid data for this chart
      </div>
    );
  }

  // For scatter data, render as bar chart instead
  if (chart.type === "scatter") {
    const barData = safeData.map((d) => ({
      name: d.name || String(d.x || ""),
      value: typeof d.value === "number" ? d.value : (typeof d.y === "number" ? d.y : 0),
    }));
    return (
      <>
        <div style={{ fontSize: 11, color: "#64748b", marginBottom: 4, textAlign: "center" }}>
          {chart.xColumn} vs {chart.yColumn}
        </div>
        <div style={{ width: "100%", height: 280 }}>
          <SafeRechartsBarChart data={barData} />
        </div>
      </>
    );
  }

  switch (chart.type) {
    case "line":
      return (
        <div style={{ width: "100%", height: 280 }}>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={safeData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={{ stroke: "#E2E8F0" }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} tickFormatter={formatTooltipValue} />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#2563EB" strokeWidth={2.5} dot={{ fill: "#2563EB", r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      );
    case "bar":
    case "horizontal_bar":
    case "stacked_bar":
      return (
        <div style={{ width: "100%", height: 280 }}>
          <SafeRechartsBarChart data={safeData} />
        </div>
      );
    case "pie":
    case "donut":
      return (
        <div style={{ width: "100%", height: 280 }}>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={safeData}
                cx="50%"
                cy="50%"
                innerRadius={chart.type === "donut" ? 60 : 0}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
                label={({ name, percent }: { name?: string; percent?: number }) => `${name || ""} ${(percent !== undefined ? (percent * 100).toFixed(0) : "0")}%`}
                labelLine={true}
              >
                {safeData.map((_entry, index) => (
                  <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend verticalAlign="bottom" height={30} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      );
    case "area":
      return (
        <div style={{ width: "100%", height: 280 }}>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={safeData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={{ stroke: "#E2E8F0" }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} tickFormatter={formatTooltipValue} />
              <Tooltip />
              <Area type="monotone" dataKey="value" stroke="#2563EB" strokeWidth={2} fill="#2563EB" fillOpacity={0.08} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      );
    default:
      return (
        <div style={{ width: "100%", height: 280 }}>
          <SafeRechartsBarChart data={safeData} />
        </div>
      );
  }
}

function SafeRechartsBarChart({ data }: { data: { name: string; value: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={{ stroke: "#E2E8F0" }} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} tickFormatter={formatTooltipValue} />
        <Tooltip />
        <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={40}>
          {data.map((_entry, index) => (
            <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

interface DashboardExportImageProps {
  dashboard: DashboardData;
}

export function DashboardExportImage({ dashboard }: DashboardExportImageProps) {
  const summary = dashboard.summary;
  const dataQuality = summary.dataQuality;
  const generatedDate = new Date(dashboard.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div
      id="dashboard-export-image"
      style={{
        width: 1440,
        padding: 48,
        backgroundColor: "#ffffff",
        fontFamily: "system-ui, -apple-system, sans-serif",
        color: "#0f172a",
      }}
    >
      {/* Header Section */}
      <div style={{ marginBottom: 32, borderBottom: "2px solid #2563eb", paddingBottom: 24 }}>
        <div style={{ fontSize: 28, fontWeight: 700, color: "#0f172a", marginBottom: 8 }}>
          {dashboard.title}
        </div>
        <div style={{ fontSize: 13, color: "#64748b", display: "flex", gap: 24, flexWrap: "wrap", alignItems: "center" }}>
          <span>Generated: {generatedDate}</span>
          <span>Type: {dashboard.datasetType}</span>
          <span>File: {summary.fileName}</span>
        </div>
      </div>

      {/* Dataset Summary Bar */}
      <div style={{ marginBottom: 32, display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center", padding: "8px 16px", backgroundColor: "#f8fafc", borderRadius: 8, border: "1px solid #e2e8f0" }}>
          <span style={{ fontSize: 13, color: "#64748b" }}>Rows</span>
          <span style={{ fontSize: 16, fontWeight: 700, color: "#0f172a" }}>{summary.rowCount.toLocaleString()}</span>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", padding: "8px 16px", backgroundColor: "#f8fafc", borderRadius: 8, border: "1px solid #e2e8f0" }}>
          <span style={{ fontSize: 13, color: "#64748b" }}>Columns</span>
          <span style={{ fontSize: 16, fontWeight: 700, color: "#0f172a" }}>{summary.columnCount}</span>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", padding: "8px 16px", backgroundColor: "#ecfdf5", borderRadius: 8, border: "1px solid #a7f3d0" }}>
          <span style={{ fontSize: 13, color: "#059669" }}>Quality Score</span>
          <span style={{ fontSize: 16, fontWeight: 700, color: "#047857" }}>{dataQuality.qualityScore}/100</span>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", padding: "8px 16px", backgroundColor: "#fffbeb", borderRadius: 8, border: "1px solid #fde68a" }}>
          <span style={{ fontSize: 13, color: "#d97706" }}>Missing Values</span>
          <span style={{ fontSize: 16, fontWeight: 700, color: "#b45309" }}>{dataQuality.totalMissingValues.toLocaleString()}</span>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", padding: "8px 16px", backgroundColor: "#fff7ed", borderRadius: 8, border: "1px solid #fed7aa" }}>
          <span style={{ fontSize: 13, color: "#ea580c" }}>Duplicates</span>
          <span style={{ fontSize: 16, fontWeight: 700, color: "#c2410c" }}>{dataQuality.duplicateRows.toLocaleString()}</span>
        </div>
      </div>

      {/* KPI Section */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: "#0f172a", marginBottom: 12 }}>Key Performance Indicators</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          {dashboard.kpis.map((kpi) => (
            <div
              key={kpi.id}
              style={{
                padding: "16px 20px",
                backgroundColor: "#f8fafc",
                borderRadius: 10,
                border: "1px solid #e2e8f0",
              }}
            >
              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>{kpi.title}</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: "#0f172a", marginBottom: 2 }}>
                {kpi.prefix || ""}
                {kpi.format === "currency"
                  ? `$${kpi.value.toLocaleString()}`
                  : kpi.format === "percentage"
                  ? `${kpi.value}%`
                  : kpi.format === "number"
                  ? kpi.value.toLocaleString()
                  : kpi.value}
                {kpi.suffix || ""}
              </div>
              {kpi.change !== undefined && (
                <div style={{ fontSize: 12, color: kpi.trend === "up" ? "#059669" : kpi.trend === "down" ? "#dc2626" : "#64748b", marginTop: 4 }}>
                  {kpi.change > 0 ? "+" : ""}{kpi.change}%
                </div>
              )}
              <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>{kpi.description}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Section - 2 Column Grid */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: "#0f172a", marginBottom: 12 }}>Data Visualizations</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
          {dashboard.charts.map((chart) => (
            <div
              key={chart.id}
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: 10,
                overflow: "hidden",
                backgroundColor: "#ffffff",
              }}
            >
              <div style={{ padding: "14px 16px 4px" }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#0f172a" }}>{chart.title}</div>
                {chart.description && (
                  <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{chart.description}</div>
                )}
              </div>
              <div style={{ padding: "4px 12px 12px" }}>
                <SafeChart chart={chart} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Insights & Recommendations Section */}
      <div style={{ marginBottom: 32, display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 24 }}>
        {/* Insights */}
        <div>
          <div style={{ fontSize: 16, fontWeight: 600, color: "#0f172a", marginBottom: 12 }}>AI Insights</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {dashboard.insights.map((insight) => (
              <div
                key={insight.id}
                style={{
                  padding: 14,
                  borderRadius: 8,
                  backgroundColor: insight.type === "anomaly" ? "#fef2f2" : insight.type === "trend" ? "#fffbeb" : "#f0fdf4",
                  border: `1px solid ${
                    insight.type === "anomaly" ? "#fecaca" : insight.type === "trend" ? "#fde68a" : "#bbf7d0"
                  }`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, color: insight.type === "anomaly" ? "#dc2626" : insight.type === "trend" ? "#d97706" : "#059669" }}>
                    {insight.type}
                  </span>
                  <span style={{ fontSize: 10, color: "#94a3b8", textTransform: "uppercase" }}>
                    confidence: {insight.confidence}
                  </span>
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#0f172a", marginBottom: 2 }}>{insight.title}</div>
                <div style={{ fontSize: 12, color: "#475569", lineHeight: 1.5 }}>{insight.content}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Recommendations */}
        <div>
          <div style={{ fontSize: 16, fontWeight: 600, color: "#0f172a", marginBottom: 12 }}>Recommendations</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {dashboard.recommendations.map((rec: Recommendation) => (
              <div
                key={rec.id}
                style={{
                  padding: 14,
                  borderRadius: 8,
                  backgroundColor: rec.priority === "high" ? "#fef2f2" : rec.priority === "medium" ? "#fffbeb" : "#f8fafc",
                  border: `1px solid ${
                    rec.priority === "high" ? "#fecaca" : rec.priority === "medium" ? "#fde68a" : "#e2e8f0"
                  }`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 20,
                    height: 20,
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 700,
                    backgroundColor: rec.priority === "high" ? "#fef2f2" : rec.priority === "medium" ? "#fffbeb" : "#f1f5f9",
                    color: rec.priority === "high" ? "#dc2626" : rec.priority === "medium" ? "#d97706" : "#64748b",
                  }}>
                    {rec.priority === "high" ? "!" : rec.priority === "medium" ? "→" : "↓"}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>{rec.title}</span>
                </div>
                <div style={{ fontSize: 12, color: "#475569", lineHeight: 1.5, marginLeft: 28 }}>{rec.description}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Data Quality Report */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: "#0f172a", marginBottom: 12 }}>Data Quality Report</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          <div style={{ padding: 14, borderRadius: 8, backgroundColor: "#ecfdf5", border: "1px solid #a7f3d0" }}>
            <div style={{ fontSize: 12, color: "#059669", fontWeight: 600, marginBottom: 4 }}>Quality Score</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#047857" }}>{dataQuality.qualityScore}/100</div>
          </div>
          <div style={{ padding: 14, borderRadius: 8, backgroundColor: "#fffbeb", border: "1px solid #fde68a" }}>
            <div style={{ fontSize: 12, color: "#d97706", fontWeight: 600, marginBottom: 4 }}>Missing Values</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#b45309" }}>{dataQuality.totalMissingValues.toLocaleString()}</div>
          </div>
          <div style={{ padding: 14, borderRadius: 8, backgroundColor: "#fff7ed", border: "1px solid #fed7aa" }}>
            <div style={{ fontSize: 12, color: "#ea580c", fontWeight: 600, marginBottom: 4 }}>Duplicate Rows</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#c2410c" }}>{dataQuality.duplicateRows.toLocaleString()}</div>
          </div>
          <div style={{ padding: 14, borderRadius: 8, backgroundColor: "#eff6ff", border: "1px solid #bfdbfe" }}>
            <div style={{ fontSize: 12, color: "#2563eb", fontWeight: 600, marginBottom: 4 }}>Unique Columns</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#1d4ed8" }}>{summary.columns.length}</div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ marginTop: 32, paddingTop: 16, borderTop: "1px solid #e2e8f0", fontSize: 11, color: "#94a3b8", textAlign: "center" }}>
        Generated by AutoInsight AI &mdash; {generatedDate}
      </div>
    </div>
  );
}