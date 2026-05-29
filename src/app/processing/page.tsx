"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ProcessingStep } from "@/components/processing/processing-step";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Sparkles, Database } from "lucide-react";

const steps = [
  "Reading CSV file",
  "Detecting column types",
  "Checking data quality",
  "Generating KPIs",
  "Building charts",
  "Writing AI insights",
];

export default function ProcessingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= steps.length - 1) {
          clearInterval(interval);
          setTimeout(() => {
            router.push("/dashboard/mock-sales-001");
          }, 800);
          return prev;
        }
        return prev + 1;
      });
    }, 700);

    return () => clearInterval(interval);
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-lg"
      >
        <Card className="overflow-hidden">
          <div className="h-1 bg-slate-100">
            <motion.div
              className="h-full bg-blue-500"
              initial={{ width: "0%" }}
              animate={{
                width: `${((currentStep + 1) / steps.length) * 100}%`,
              }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
            />
          </div>
          <CardHeader className="pb-4 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                className="flex items-center justify-center"
              >
                <Database className="h-7 w-7 text-blue-600" />
              </motion.div>
            </div>
            <CardTitle className="text-xl">Analyzing Your Dataset</CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              AI is processing your CSV file and preparing your dashboard
            </p>
          </CardHeader>
          <CardContent className="space-y-3 pb-8">
            {steps.map((step, index) => (
              <ProcessingStep
                key={step}
                label={step}
                status={
                  index < currentStep
                    ? "completed"
                    : index === currentStep
                    ? "processing"
                    : "pending"
                }
                index={index}
              />
            ))}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}