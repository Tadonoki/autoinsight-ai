"use client";

import React, { useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { UploadArea } from "@/components/upload/upload-area";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { ArrowRight, Columns3, Rows3, Loader2, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Papa from "papaparse";
import { inspectDataset, type DatasetInspection } from "@/lib/csv/inspect-dataset";
import { formatValueByColumn } from "@/lib/format/format-value";

const typeColors: Record<string, string> = {
  date: "bg-blue-50 text-blue-700 border-blue-200",
  number: "bg-emerald-50 text-emerald-700 border-emerald-200",
  category: "bg-purple-50 text-purple-700 border-purple-200",
  identifier: "bg-slate-50 text-slate-700 border-slate-200",
  text: "bg-orange-50 text-orange-700 border-orange-200",
  boolean: "bg-cyan-50 text-cyan-700 border-cyan-200",
};

export default function UploadPage() {
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsing, setParsing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<{
    headers: string[];
    rows: Record<string, string>[];
    previewRows: Record<string, string>[];
    inspection: ReturnType<typeof inspectDataset>;
  } | null>(null);

  const handleFileSelect = async (file: File) => {
    setSelectedFile(file);
    setError(null);
    setParsing(true);
    setParsedData(null);

    try {
      const text = await file.text();

      const results = Papa.parse(text, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: false,
      });

      const headers = results.meta.fields || [];
      const rows = results.data as Record<string, string>[];

      if (headers.length === 0) {
        setError("CSV file has no columns");
        return;
      }

      if (rows.length === 0) {
        setError("CSV file has no data rows");
        return;
      }

      const inspection = inspectDataset({ headers, rows, raw: text });
      const previewRows = rows.slice(0, 5);

      setParsedData({
        headers,
        rows,
        previewRows,
        inspection,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to parse CSV file");
    } finally {
      setParsing(false);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    setParsedData(null);
    setError(null);
  };

  const handleGenerate = async () => {
    if (!selectedFile || !parsedData) return;

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("/api/analyze-csv", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to analyze CSV");
      }

      router.push(`/dashboard/${result.dashboardId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed. Please try again.");
      setUploading(false);
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Upload File</CardTitle>
          <CardDescription>
            Drag and drop your CSV file or click to browse
          </CardDescription>
        </CardHeader>
        <CardContent>
          <UploadArea
            onFileSelect={handleFileSelect}
            selectedFile={selectedFile}
            onClear={handleClear}
          />
        </CardContent>
      </Card>

      {/* Error Alert */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Parsing State */}
      <AnimatePresence>
        {parsing && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                  <p className="text-sm text-slate-500">Parsing CSV file...</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {parsedData && !parsing && !uploading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Dataset Preview</CardTitle>
                    <CardDescription>
                      First 5 rows of your dataset
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 text-sm text-slate-500">
                      <Rows3 className="h-4 w-4" />
                      <span>{parsedData.inspection.rowCount.toLocaleString()} rows</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-slate-500">
                      <Columns3 className="h-4 w-4" />
                      <span>{parsedData.headers.length} columns</span>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        {parsedData.headers.map((header) => (
                          <th key={header} className="px-4 py-3 font-medium text-slate-500">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {parsedData.previewRows.map((row, i) => (
                        <tr
                          key={i}
                          className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                        >
                          {parsedData.headers.map((header) => {
                            const colMeta = parsedData.inspection.columns.find(
                              (c) => c.name === header
                            );
                            const value = row[header] || "";
                            return (
                              <td key={header} className="px-4 py-3 text-slate-900">
                                {formatValueByColumn(value, header)}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Detected Columns</CardTitle>
                    <CardDescription>
                      AI-detected data types for each column
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {parsedData.inspection.columns.map((col) => (
                    <div
                      key={col.name}
                      className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {col.name}
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {col.uniqueCount} unique
                          {col.missingCount > 0 && ` · ${col.missingCount} missing`}
                        </p>
                      </div>
                      <Badge
                        variant="outline"
                        className={typeColors[col.detectedType] || "bg-slate-50 text-slate-700 border-slate-200"}
                      >
                        {col.detectedType}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button
                size="lg"
                onClick={handleGenerate}
                disabled={uploading}
                className="gap-2"
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    Generate Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Uploading State */}
      <AnimatePresence>
        {uploading && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
          >
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="relative">
                  <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
                </div>
                <h3 className="mt-6 text-lg font-semibold text-slate-900">
                  AI is analyzing your data...
                </h3>
                <p className="mt-2 text-sm text-slate-500">
                  Uploading CSV, inspecting dataset, and generating dashboard
                </p>
                <div className="mt-8 flex items-center gap-4">
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <div className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
                    Uploading file
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Analyzing data
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <div className="h-1.5 w-1.5 rounded-full bg-purple-500 animate-pulse" />
                    Generating dashboard
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </AppShell>
  );
}
