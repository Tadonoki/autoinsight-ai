"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AIInsight } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  Lightbulb,
  TrendingUp,
  AlertTriangle,
  Sparkles,
  ShieldAlert,
  BarChart3,
} from "lucide-react";

interface InsightCardProps {
  insight: AIInsight;
}

const insightConfig = {
  summary: {
    icon: BarChart3,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    label: "Summary",
    variant: "default" as const,
  },
  trend: {
    icon: TrendingUp,
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
    label: "Trend",
    variant: "success" as const,
  },
  anomaly: {
    icon: AlertTriangle,
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    label: "Anomaly",
    variant: "warning" as const,
  },
  recommendation: {
    icon: Lightbulb,
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    label: "Recommendation",
    variant: "default" as const,
  },
  data_quality: {
    icon: ShieldAlert,
    color: "text-red-600",
    bgColor: "bg-red-50",
    label: "Data Quality",
    variant: "destructive" as const,
  },
};

export function InsightCard({ insight }: InsightCardProps) {
  const config = insightConfig[insight.type];
  const Icon = config.icon;

  return (
    <Card className="group hover:shadow-md transition-all duration-200">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-xl",
                config.bgColor
              )}
            >
              <Icon className={cn("h-4.5 w-4.5", config.color)} strokeWidth={2} />
            </div>
            <div>
              <CardTitle className="text-sm">{insight.title}</CardTitle>
              <Badge variant={config.variant} className="mt-1">
                {config.label}
              </Badge>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm leading-relaxed text-slate-600">{insight.content}</p>
      </CardContent>
    </Card>
  );
}