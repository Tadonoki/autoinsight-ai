"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Loader2, CheckCircle2, Circle } from "lucide-react";
import { motion } from "framer-motion";

interface ProcessingStepProps {
  label: string;
  status: "pending" | "processing" | "completed";
  index: number;
}

export function ProcessingStep({ label, status, index }: ProcessingStepProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.15, duration: 0.4 }}
      className={cn(
        "flex items-center gap-4 rounded-2xl border p-4 transition-all",
        status === "completed"
          ? "border-emerald-200 bg-emerald-50/50"
          : status === "processing"
          ? "border-blue-200 bg-blue-50/50 shadow-sm"
          : "border-slate-200 bg-white opacity-50"
      )}
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center">
        {status === "completed" ? (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <CheckCircle2 className="h-6 w-6 text-emerald-500" />
          </motion.div>
        ) : status === "processing" ? (
          <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
        ) : (
          <Circle className="h-5 w-5 text-slate-300" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p
          className={cn(
            "text-sm font-medium",
            status === "completed"
              ? "text-emerald-700"
              : status === "processing"
              ? "text-blue-700"
              : "text-slate-500"
          )}
        >
          {label}
        </p>
      </div>
      {status === "processing" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-xs text-blue-500 font-medium"
        >
          Processing...
        </motion.div>
      )}
      {status === "completed" && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-xs text-emerald-600 font-medium"
        >
          Done
        </motion.div>
      )}
    </motion.div>
  );
}