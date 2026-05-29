"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { KPI } from "@/lib/types";
import { formatKPIValue } from "@/lib/format/format-value";
import { TrendingUp, TrendingDown, Minus, ArrowUpRight, ArrowDownRight } from "lucide-react";

interface KPICardProps {
  kpi: KPI;
  index?: number;
}

export function KPICard({ kpi, index = 0 }: KPICardProps) {
  const formattedValue = React.useMemo(() => {
    return formatKPIValue(kpi.value, kpi.format, kpi.prefix, kpi.suffix);
  }, [kpi]);

  const trendIcon = {
    up: TrendingUp,
    down: TrendingDown,
    neutral: Minus,
  };

  const trendColor = {
    up: "text-emerald-600 bg-emerald-50 border-emerald-200",
    down: "text-red-600 bg-red-50 border-red-200",
    neutral: "text-slate-600 bg-slate-50 border-slate-200",
  };

  const TrendIcon = trendIcon[kpi.trend || "neutral"];

  return (
    <Card className="group hover:shadow-md transition-all duration-200">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-sm text-slate-500 font-medium">{kpi.title}</p>
            <div className="flex items-baseline gap-1.5">
              <h3 className="text-2xl font-bold tracking-tight text-slate-900">
                {formattedValue}
              </h3>
            </div>
          </div>
          {kpi.change !== undefined && (
            <div
              className={cn(
                "flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium",
                trendColor[kpi.trend || "neutral"]
              )}
            >
              {kpi.trend === "up" ? (
                <ArrowUpRight className="h-3 w-3" />
              ) : kpi.trend === "down" ? (
                <ArrowDownRight className="h-3 w-3" />
              ) : null}
              {kpi.change > 0 ? "+" : ""}
              {kpi.change}%
            </div>
          )}
        </div>
        <p className="mt-2 text-xs text-slate-400">{kpi.description}</p>
      </CardContent>
    </Card>
  );
}