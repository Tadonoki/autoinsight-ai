"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartConfig } from "@/lib/types";
import { detectColumnFormat } from "@/lib/format/format-value";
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
  ScatterChart,
  Scatter,
  ComposedChart,
} from "recharts";

interface ChartCardProps {
  chart: ChartConfig;
}

const CHART_COLORS = ["#2563EB", "#3B82F6", "#60A5FA", "#93C5FD", "#BFDBFE", "#DBEAFE"];
const PIE_COLORS = ["#2563EB", "#3B82F6", "#60A5FA", "#7C3AED", "#F59E0B", "#EF4444", "#10B981", "#8B5CF6"];
const HEATMAP_COLORS = ["#DBEAFE", "#93C5FD", "#60A5FA", "#3B82F6", "#2563EB", "#1D4ED8"];

function formatTooltipValue(value: number, yColumn: string): string {
  const format = detectColumnFormat(yColumn);
  switch (format) {
    case "currency":
      return `Rp ${Math.round(value).toLocaleString("id-ID")}`;
    case "percentage":
      if (value === Math.floor(value)) {
        return `${value}%`;
      }
      const strVal = String(value);
      const decimalPlaces = strVal.includes(".") ? strVal.split(".")[1]?.length || 1 : 1;
      return `${value.toFixed(decimalPlaces)}%`;
    default:
      return new Intl.NumberFormat("id-ID").format(value);
  }
}

function renderCustomTooltip(yColumn: string) {
  return function CustomTooltip({ active, payload, label }: any) {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg">
          <p className="text-sm font-medium text-slate-900">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm text-slate-600">
              {entry.name}: {formatTooltipValue(entry.value, entry.name === "value" ? yColumn : entry.name)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };
}

function formatYAxis(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return value.toString();
}

export function ChartCard({ chart }: ChartCardProps) {
  const renderChart = () => {
    switch (chart.type) {
      case "line":
        return (
          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={chart.data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: "#94A3B8" }}
                axisLine={{ stroke: "#E2E8F0" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#94A3B8" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={formatYAxis}
              />
              <Tooltip content={renderCustomTooltip(chart.yColumn)} />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#2563EB"
                strokeWidth={2.5}
                dot={{ fill: "#2563EB", strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: "#2563EB" }}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case "bar":
        return (
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={chart.data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "#94A3B8" }}
                axisLine={{ stroke: "#E2E8F0" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#94A3B8" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={formatYAxis}
              />
              <Tooltip content={renderCustomTooltip(chart.yColumn)} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={48}>
                {chart.data.map((entry, index) => (
                  <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        );

      case "pie":
      case "donut":
        return (
          <ResponsiveContainer width="100%" height={320}>
            <PieChart>
              <Pie
                data={chart.data}
                cx="50%"
                cy="50%"
                innerRadius={chart.type === "donut" ? 60 : 0}
                outerRadius={120}
                paddingAngle={2}
                dataKey="value"
              >
                {chart.data.map((entry, index) => (
                  <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={renderCustomTooltip(chart.yColumn)} />
              <Legend
                verticalAlign="bottom"
                height={36}
                formatter={(value: string) => (
                  <span className="text-sm text-slate-600">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        );

      case "area":
        return (
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={chart.data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: "#94A3B8" }}
                axisLine={{ stroke: "#E2E8F0" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#94A3B8" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={formatYAxis}
              />
              <Tooltip content={renderCustomTooltip(chart.yColumn)} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#2563EB"
                strokeWidth={2}
                fill="url(#areaGradient)"
              />
              <defs>
                <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity={0.02} />
                </linearGradient>
              </defs>
            </AreaChart>
          </ResponsiveContainer>
        );

      case "scatter":
        return (
          <ResponsiveContainer width="100%" height={320}>
            <ScatterChart margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis
                dataKey="x"
                name={chart.xColumn || "x"}
                tick={{ fontSize: 12, fill: "#94A3B8" }}
                axisLine={{ stroke: "#E2E8F0" }}
                tickLine={false}
                tickFormatter={formatYAxis}
              />
              <YAxis
                dataKey="y"
                name={chart.yColumn || "y"}
                tick={{ fontSize: 12, fill: "#94A3B8" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={formatYAxis}
              />
              <Tooltip
                cursor={{ strokeDasharray: "3 3" }}
                content={({ active, payload }: any) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg">
                        <p className="text-sm text-slate-600">
                          {chart.xColumn}: {formatYAxis(data.x)}
                        </p>
                        <p className="text-sm text-slate-600">
                          {chart.yColumn}: {formatYAxis(data.y)}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Scatter
                data={chart.data as any}
                fill="#2563EB"
                fillOpacity={0.6}
              />
            </ScatterChart>
          </ResponsiveContainer>
        );

      case "horizontal_bar":
        return (
          <ResponsiveContainer width="100%" height={Math.max(200, chart.data.length * 32)}>
            <BarChart
              data={chart.data}
              layout="vertical"
              margin={{ top: 5, right: 20, left: 80, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fontSize: 12, fill: "#94A3B8" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={formatYAxis}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fontSize: 11, fill: "#64748B" }}
                axisLine={{ stroke: "#E2E8F0" }}
                tickLine={false}
                width={Math.max(60, Math.min(140, 80))}
              />
              <Tooltip content={renderCustomTooltip(chart.yColumn)} />
              <Bar dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={24}>
                {chart.data.map((entry, index) => (
                  <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        );

      case "stacked_bar":
        return (
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={chart.data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "#94A3B8" }}
                axisLine={{ stroke: "#E2E8F0" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#94A3B8" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={formatYAxis}
              />
              <Tooltip content={renderCustomTooltip(chart.yColumn)} />
              <Legend
                verticalAlign="top"
                height={36}
                formatter={(value: string) => (
                  <span className="text-sm text-slate-600">{value}</span>
                )}
              />
              {(chart.subCategories || []).map((cat, idx) => (
                <Bar
                  key={cat}
                  dataKey={cat}
                  stackId="a"
                  fill={PIE_COLORS[idx % PIE_COLORS.length]}
                  radius={idx === (chart.subCategories || []).length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        );

      case "heatmap":
        return (
          <div className="overflow-x-auto">
            <div className="min-w-[400px]">
              {/* Extract unique categories from data */}
              {(() => {
                const uniqueNames = [...new Set(chart.data.map((d) => d.name))].slice(0, 8);
                const uniqueCategories = [...new Set(chart.data.map((d) => d.category as string))].slice(0, 6);

                // Build a lookup map
                const valueMap: Record<string, Record<string, number>> = {};
                chart.data.forEach((d) => {
                  if (!valueMap[d.name]) valueMap[d.name] = {};
                  valueMap[d.name][d.category as string] = d.value as number;
                });

                // Find max value for color scaling
                const maxVal = Math.max(...chart.data.map((d) => d.value as number), 1);

                return (
                  <div className="p-2">
                    <div className="grid" style={{ gridTemplateColumns: `auto repeat(${uniqueCategories.length}, 1fr)` }}>
                      {/* Header row */}
                      <div className="p-2 text-xs font-medium text-slate-500" />
                      {uniqueCategories.map((cat) => (
                        <div key={cat} className="p-2 text-xs font-medium text-slate-500 text-center truncate">
                          {cat.length > 12 ? cat.substring(0, 12) + "..." : cat}
                        </div>
                      ))}
                      {/* Data rows */}
                      {uniqueNames.map((name) => (
                        <React.Fragment key={name}>
                          <div className="p-2 text-xs font-medium text-slate-600 truncate">
                            {name.length > 15 ? name.substring(0, 15) + "..." : name}
                          </div>
                          {uniqueCategories.map((cat) => {
                            const val = valueMap[name]?.[cat] || 0;
                            const intensity = val / maxVal;
                            const colorIdx = Math.min(HEATMAP_COLORS.length - 1, Math.floor(intensity * HEATMAP_COLORS.length));
                            return (
                              <div
                                key={`${name}-${cat}`}
                                className="p-2 text-center text-xs font-medium rounded"
                                style={{
                                  backgroundColor: HEATMAP_COLORS[Math.max(0, colorIdx - 1)],
                                  color: intensity > 0.5 ? "#fff" : "#475569",
                                }}
                                title={`${name} - ${cat}: ${formatYAxis(val)}`}
                              >
                                {formatYAxis(val)}
                              </div>
                            );
                          })}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        );

      case "table_summary":
        return (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-2 px-3 font-medium text-slate-600">{chart.xColumn || "Category"}</th>
                  <th className="text-right py-2 px-3 font-medium text-slate-600">{chart.yColumn || "Value"}</th>
                </tr>
              </thead>
              <tbody>
                {chart.data.slice(0, 10).map((row, idx) => (
                  <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-2 px-3 text-slate-700">{row.name}</td>
                    <td className="py-2 px-3 text-right font-medium text-slate-900">
                      {formatTooltipValue(row.value as number, chart.yColumn)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      default:
        return (
          <div className="flex items-center justify-center h-64 text-slate-400">
            Chart type not supported
          </div>
        );
    }
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{chart.title}</CardTitle>
        {chart.description && (
          <CardDescription>{chart.description}</CardDescription>
        )}
      </CardHeader>
      <CardContent>{renderChart()}</CardContent>
    </Card>
  );
}