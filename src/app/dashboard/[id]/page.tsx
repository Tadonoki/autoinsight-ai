"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { notFound, useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { KPICard } from "@/components/dashboard/kpi-card";
import { ChartCard } from "@/components/dashboard/chart-card";
import { InsightCard } from "@/components/dashboard/insight-card";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Recommendation, DashboardData } from "@/lib/types";
import {
  Download,
  Loader2,
  AlertCircle,
  Image,
} from "lucide-react";
import { motion } from "framer-motion";
import { exportDashboardAsImage } from "@/lib/export/export-dashboard";
import { DashboardExportImage } from "@/components/export/dashboard-export-image";

interface DashboardPageProps {
  params: Promise<{ id: string }>;
}

const containerVariants = {
  hidden: { opacity: 0 } as const,
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  } as const,
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 } as const,
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" as const },
  } as const,
};

export default function DashboardPage({ params }: DashboardPageProps) {
  const { id } = React.use(params);
  const router = useRouter();
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const exportImageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function fetchDashboard() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/dashboard/${id}`);
        const result = await response.json();

        if (!response.ok || !result.success) {
          if (response.status === 404) {
            notFound();
          }
          throw new Error(result.error || "Failed to load dashboard");
        }

        setDashboard(result.dashboard);
      } catch (err) {
        if (err instanceof Error && err.message.includes("NEXT_NOT_FOUND")) {
          notFound();
        }
        setError(err instanceof Error ? err.message : "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, [id, router]);

  const handleExportImage = useCallback(async () => {
    if (!dashboard) return;
    setExporting(true);
    setExportError(null);
    try {
      // Wait for the hidden export image to render charts
      await new Promise((resolve) => setTimeout(resolve, 800));
      const fileName = (dashboard?.title || "dashboard")
        .replace(/[^a-zA-Z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .toLowerCase();
      await exportDashboardAsImage("dashboard-export-image", fileName);
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : "Failed to export image"
      );
    } finally {
      setExporting(false);
    }
  }, [dashboard]);

  if (loading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            <p className="text-sm text-slate-500">Loading dashboard...</p>
          </div>
        </div>
      </AppShell>
    );
  }

  if (error) {
    return (
      <AppShell>
        <div className="flex flex-col items-center justify-center gap-4 min-h-[60vh]">
          <div className="flex items-center gap-2 text-red-600">
            <AlertCircle className="h-5 w-5" />
            <p className="text-sm font-medium">{error}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push("/upload")}
          >
            Upload New CSV
          </Button>
        </div>
      </AppShell>
    );
  }

  if (!dashboard) {
    return null;
  }

  const summary = dashboard.summary;
  const dataQuality = summary.dataQuality;

  return (
    <AppShell>
      {/* Export Controls */}
      <div className="mb-4 flex items-center justify-end gap-2">
        {exportError && (
          <p className="text-xs text-red-500 mr-2">{exportError}</p>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={handleExportImage}
          disabled={exporting}
          className="gap-1.5"
        >
          {exporting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Image className="h-3.5 w-3.5" />
          )}
          {exporting ? "Exporting Image..." : "Export Image"}
        </Button>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6 max-w-full overflow-x-hidden"
      >
        {/* Visible Dashboard Content (unchanged) */}
        <div className="space-y-6 max-w-full overflow-x-hidden">
            {/* Dataset Summary */}
            <motion.div variants={itemVariants}>
              <Card>
                <CardContent className="p-4">
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Download className="h-4 w-4 text-slate-400" />
                      <span className="text-slate-600">{summary.fileName}</span>
                    </div>
                    <div className="h-4 w-px bg-slate-200" />
                    <span className="text-slate-500">
                      <strong className="text-slate-700">{summary.rowCount.toLocaleString()}</strong> rows
                    </span>
                    <div className="h-4 w-px bg-slate-200" />
                    <span className="text-slate-500">
                      <strong className="text-slate-700">{summary.columnCount}</strong> columns
                    </span>
                    <div className="h-4 w-px bg-slate-200" />
                    <div className="flex items-center gap-1">
                      <Loader2 className="h-4 w-4 text-emerald-500" />
                      <span className="text-emerald-600 font-medium">
                        Quality Score: {dataQuality.qualityScore}/100
                      </span>
                    </div>
                    <div className="h-4 w-px bg-slate-200" />
                    <Badge variant="secondary" className="capitalize">
                      {dashboard.datasetType}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* KPI Cards */}
            <motion.div variants={itemVariants}>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {dashboard.kpis.map((kpi, index) => (
                  <KPICard key={kpi.id} kpi={kpi} index={index} />
                ))}
              </div>
            </motion.div>

            {/* Charts Grid */}
            <motion.div variants={itemVariants}>
              <div className="grid gap-6 lg:grid-cols-2">
                {dashboard.charts.map((chart) => (
                  <ChartCard key={chart.id} chart={chart} />
                ))}
              </div>
            </motion.div>

            {/* AI Insights & Recommendations */}
            <motion.div variants={itemVariants} className="grid gap-6 lg:grid-cols-2">
              {/* Insights */}
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-slate-900">
                  AI Insights
                </h2>
                <div className="space-y-3">
                  {dashboard.insights.map((insight) => (
                    <InsightCard key={insight.id} insight={insight} />
                  ))}
                </div>
              </div>

              {/* Recommendations */}
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-slate-900">
                  Recommendations
                </h2>
                <div className="space-y-3">
                  {dashboard.recommendations.map((rec: Recommendation) => (
                    <Card key={rec.id} className="hover:shadow-md transition-all duration-200">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 text-xs font-bold">
                            {rec.priority === "high" ? "!" : rec.priority === "medium" ? "→" : "↓"}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-900">{rec.title}</p>
                            <p className="text-sm text-slate-500 mt-0.5 leading-relaxed">
                              {rec.description}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Data Quality Panel */}
            <motion.div variants={itemVariants}>
              <Card>
                <CardHeader>
                  <CardTitle>Data Quality Report</CardTitle>
                  <CardDescription>
                    Overview of data quality issues detected in your dataset
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
                      <p className="text-sm text-emerald-600 font-medium">Quality Score</p>
                      <p className="text-2xl font-bold text-emerald-700 mt-1">
                        {dataQuality.qualityScore}/100
                      </p>
                    </div>
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
                      <p className="text-sm text-amber-600 font-medium">Missing Values</p>
                      <p className="text-2xl font-bold text-amber-700 mt-1">
                        {dataQuality.totalMissingValues.toLocaleString()}
                      </p>
                    </div>
                    <div className="rounded-xl bg-orange-50 border border-orange-200 p-4">
                      <p className="text-sm text-orange-600 font-medium">Duplicate Rows</p>
                      <p className="text-2xl font-bold text-orange-700 mt-1">
                        {dataQuality.duplicateRows.toLocaleString()}
                      </p>
                    </div>
                    <div className="rounded-xl bg-blue-50 border border-blue-200 p-4">
                      <p className="text-sm text-blue-600 font-medium">Unique Columns</p>
                      <p className="text-2xl font-bold text-blue-700 mt-1">
                        {summary.columns.length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
        </div>
      </motion.div>

      {/* Hidden export image - rendered off-screen for html2canvas capture */}
      <div
        ref={exportImageRef}
        style={{
          position: "absolute",
          left: "-9999px",
          top: "0",
          zIndex: "-1000",
        }}
      >
        {dashboard && <DashboardExportImage dashboard={dashboard} />}
      </div>
    </AppShell>
  );
}