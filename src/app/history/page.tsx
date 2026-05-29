"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DatasetHistoryItem } from "@/lib/types";
import {
  BarChart3,
  Search,
  ArrowUpRight,
  Trash2,
  Clock,
  Database,
  Columns3,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 } as const,
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  } as const,
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 } as const,
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: "easeOut" as const },
  } as const,
};

const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  completed: {
    label: "Completed",
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: <CheckCircle2 className="h-3 w-3" />,
  },
  processing: {
    label: "Processing",
    color: "bg-blue-50 text-blue-700 border-blue-200",
    icon: <Loader2 className="h-3 w-3 animate-spin" />,
  },
  failed: {
    label: "Failed",
    color: "bg-red-50 text-red-700 border-red-200",
    icon: <AlertCircle className="h-3 w-3" />,
  },
  uploaded: {
    label: "Uploaded",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    icon: <Clock className="h-3 w-3" />,
  },
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function HistoryPage() {
  const [historyItems, setHistoryItems] = useState<DatasetHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string | null>(null);

  useEffect(() => {
    async function fetchHistory() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch("/api/history");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.error || "Failed to fetch history");
        }

        setHistoryItems(result.items);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load history");
      } finally {
        setLoading(false);
      }
    }

    fetchHistory();
  }, []);

  const filteredItems = historyItems.filter((item) => {
    const matchesSearch =
      item.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.datasetType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.dashboardTitle.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = !filterStatus || item.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const completedCount = historyItems.filter((i) => i.status === "completed").length;
  const processingCount = historyItems.filter((i) => i.status === "processing").length;
  const failedCount = historyItems.filter((i) => i.status === "failed").length;

  return (
    <AppShell>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-8 max-w-full overflow-x-hidden"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Dataset History
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              View and manage your previously uploaded datasets and dashboards.
            </p>
          </div>
          <Link href="/upload">
            <Button className="gap-2">
              <FileSpreadsheet className="h-4 w-4" />
              Upload New Dataset
            </Button>
          </Link>
        </motion.div>

          {/* Search & Filters */}
          <motion.div variants={itemVariants} className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                placeholder="Search datasets..."
                className="pl-10 h-10"
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              {["completed", "processing", "failed"].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(filterStatus === status ? null : status)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all border ${
                    filterStatus === status
                      ? "bg-blue-50 text-blue-700 border-blue-200"
                      : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50 hover:text-slate-700"
                  }`}
                >
                  {statusConfig[status].icon}
                  {statusConfig[status].label}
                </button>
              ))}
              {filterStatus && (
                <button
                  onClick={() => setFilterStatus(null)}
                  className="text-xs text-slate-400 hover:text-slate-600 underline"
                >
                  Clear
                </button>
              )}
            </div>
          </motion.div>

          {/* Loading State */}
          {loading && (
            <motion.div variants={itemVariants}>
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                  <p className="text-sm text-slate-500 mt-3">Loading history...</p>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Error State */}
          {error && !loading && (
            <motion.div variants={itemVariants}>
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <div className="flex items-center gap-2 text-red-600 mb-3">
                    <AlertCircle className="h-5 w-5" />
                    <p className="text-sm font-medium">{error}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Dataset List */}
          {!loading && !error && filteredItems.length === 0 && (
            <motion.div variants={itemVariants}>
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 mb-4">
                    <Database className="h-7 w-7 text-slate-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">No datasets found</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    {searchQuery
                      ? "Try a different search term or clear filters."
                      : "Upload your first CSV dataset to get started."}
                  </p>
                  {!searchQuery && (
                    <Link href="/upload" className="mt-4">
                      <Button variant="outline" size="sm" className="gap-2">
                        <FileSpreadsheet className="h-4 w-4" />
                        Upload Dataset
                      </Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}

          {!loading && !error && filteredItems.length > 0 && (
            <motion.div variants={itemVariants} className="space-y-3">
              {filteredItems.map((item, index) => (
                <motion.div
                  key={item.id}
                  variants={itemVariants}
                  custom={index}
                >
                  <Card className="hover:shadow-md hover:border-slate-300 transition-all duration-200 group">
                    <CardContent className="p-5">
                      {/* Desktop layout: horizontal row with inline actions */}
                      <div className="hidden sm:flex items-start justify-between gap-4">
                        <div className="flex items-start gap-4 min-w-0">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <BarChart3 className="h-5.5 w-5.5" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-base font-semibold text-slate-900 truncate">
                                {item.dashboardTitle}
                              </h3>
                              <Badge
                                className={`border ${statusConfig[item.status]?.color}`}
                              >
                                <span className="flex items-center gap-1">
                                  {statusConfig[item.status]?.icon}
                                  {statusConfig[item.status]?.label}
                                </span>
                              </Badge>
                            </div>
                            <p className="text-sm text-slate-500 mt-1 truncate">
                              {item.fileName}
                            </p>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-slate-400">
                              <span className="flex items-center gap-1">
                                <Database className="h-3 w-3" />
                                {item.rowCount.toLocaleString()} rows
                              </span>
                              <span className="flex items-center gap-1">
                                <Columns3 className="h-3 w-3" />
                                {item.columnCount} columns
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {formatDate(item.createdAt)}
                              </span>
                              <Badge variant="outline" className="text-xs capitalize">
                                {item.datasetType}
                              </Badge>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {item.status === "completed" && (
                            <Link href={`/dashboard/${item.id}`}>
                              <Button size="sm" className="gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                <ArrowUpRight className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Open</span>
                              </Button>
                            </Link>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-slate-300 hover:text-red-500 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      {/* Mobile layout: stacked card with bottom actions */}
                      <div className="sm:hidden space-y-3">
                        {/* Icon + Title + Status */}
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                            <BarChart3 className="h-5 w-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h3 className="text-sm font-semibold text-slate-900 truncate">
                                {item.dashboardTitle}
                              </h3>
                              <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium border ${statusConfig[item.status]?.color}`}>
                                {statusConfig[item.status]?.icon}
                                {statusConfig[item.status]?.label}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5 truncate">
                              {item.fileName}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="shrink-0 -mr-1.5 -mt-1 h-8 w-8 text-slate-300 hover:text-red-500 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        {/* Metadata row */}
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                          <span className="flex items-center gap-1">
                            <Database className="h-3 w-3" />
                            {item.rowCount.toLocaleString()} rows
                          </span>
                          <span className="flex items-center gap-1">
                            <Columns3 className="h-3 w-3" />
                            {item.columnCount} cols
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDate(item.createdAt)}
                          </span>
                          <span className="text-[10px] capitalize text-slate-400 px-1.5 py-0.5 rounded border border-slate-200">
                            {item.datasetType}
                          </span>
                        </div>

                        {/* Actions row */}
                        <div className="flex items-center gap-2 pt-1">
                          {item.status === "completed" ? (
                            <Link href={`/dashboard/${item.id}`} className="flex-1">
                              <Button size="sm" className="w-full gap-2 text-sm">
                                <ArrowUpRight className="h-4 w-4" />
                                Open Dashboard
                              </Button>
                            </Link>
                          ) : item.status === "processing" ? (
                            <Button size="sm" disabled className="flex-1 gap-2 text-sm opacity-70">
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Processing
                            </Button>
                          ) : (
                            <Button size="sm" disabled className="flex-1 gap-2 text-sm opacity-70">
                              <AlertCircle className="h-4 w-4" />
                              Failed
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}

        {/* Summary Stats */}
        {!loading && !error && (
          <motion.div variants={itemVariants}>
            <Card>
              <CardContent className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-4 text-sm">
                  <div className="flex items-center gap-2 text-slate-500">
                    <Database className="h-4 w-4" />
                    <span>
                      <strong className="text-slate-700">{historyItems.length}</strong> total datasets
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-emerald-600">
                      <strong>{completedCount}</strong> completed
                    </span>
                    <span className="text-blue-600">
                      <strong>{processingCount}</strong> processing
                    </span>
                    <span className="text-red-600">
                      <strong>{failedCount}</strong> failed
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </motion.div>
    </AppShell>
  );
}