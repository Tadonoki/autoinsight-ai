"use client";

import React from "react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Upload,
  History,
  BarChart3,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface SidebarProps {
  dashboardId: string;
}

export function Sidebar({ dashboardId }: SidebarProps) {
  const [collapsed, setCollapsed] = React.useState(false);
  const pathname = usePathname();

  const navItems = [
    {
      label: "Dashboard",
      href: `/dashboard/${dashboardId}`,
      icon: LayoutDashboard,
      active: pathname === `/dashboard/${dashboardId}`,
    },
    {
      label: "Upload",
      href: "/upload",
      icon: Upload,
      active: pathname === "/upload",
    },
    {
      label: "History",
      href: "/history",
      icon: History,
      active: pathname === "/history",
    },
  ];

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 flex h-full flex-col border-r border-slate-200 bg-white transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
        <Link
          href="/"
          className={cn(
            "flex items-center gap-2.5 overflow-hidden transition-all",
            collapsed ? "w-0 opacity-0" : "w-auto opacity-100"
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600">
            <BarChart3 className="h-4.5 w-4.5 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-sm font-semibold tracking-tight text-slate-900 whitespace-nowrap">
            AutoInsight
          </span>
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
              item.active
                ? "bg-blue-50 text-blue-700"
                : "text-slate-500 hover:bg-slate-100 hover:text-slate-900",
              collapsed && "justify-center px-2"
            )}
            title={collapsed ? item.label : undefined}
          >
            <item.icon className="h-5 w-5 shrink-0" strokeWidth={1.5} />
            <span
              className={cn(
                "whitespace-nowrap transition-all",
                collapsed ? "w-0 overflow-hidden opacity-0" : "w-auto opacity-100"
              )}
            >
              {item.label}
            </span>
          </Link>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-3">
        <div
          className={cn(
            "flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5",
            collapsed && "justify-center px-2"
          )}
        >
          <div className="h-7 w-7 shrink-0 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-medium">
            A
          </div>
          <div
            className={cn(
              "whitespace-nowrap transition-all",
              collapsed ? "w-0 overflow-hidden opacity-0" : "w-auto opacity-100"
            )}
          >
            <p className="text-sm font-medium text-slate-900">Demo User</p>
            <p className="text-xs text-slate-500">demo@autoinsight.ai</p>
          </div>
        </div>
      </div>
    </aside>
  );
}