"use client";

import React from "react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-context";
import {
  Upload,
  History,
  Settings,
  BarChart3,
  LogOut,
  LayoutDashboard,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

interface AppSidebarProps {
  open?: boolean;
  onClose?: () => void;
  mobile?: boolean;
}

export function AppSidebar({ open, onClose, mobile }: AppSidebarProps) {
  const [collapsed, setCollapsed] = React.useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();

  const navItems = [
    {
      label: "Upload CSV",
      href: "/upload",
      icon: Upload,
      active: pathname === "/upload",
    },
    {
      label: "Dashboard History",
      href: "/history",
      icon: History,
      active: pathname === "/history",
    },
    {
      label: "Settings",
      href: "/settings",
      icon: Settings,
      active: pathname === "/settings",
    },
  ];

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  // Mobile drawer sidebar
  if (mobile) {
    return (
      <>
        {open && (
          <div
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm md:hidden"
            onClick={onClose}
          />
        )}
        <aside
          className={cn(
            "fixed left-0 top-0 z-50 flex h-full flex-col border-r border-slate-200 bg-white transition-all duration-300 md:hidden",
            open ? "translate-x-0" : "-translate-x-full",
            "w-72"
          )}
        >
          {/* Logo + Close */}
          <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
            <Link
              href="/"
              onClick={onClose}
              className="flex items-center gap-2.5"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600">
                <BarChart3 className="h-4.5 w-4.5 text-white" strokeWidth={2.5} />
              </div>
              <span className="text-sm font-semibold tracking-tight text-slate-900 whitespace-nowrap">
                AutoInsight
              </span>
            </Link>
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
            {pathname.startsWith("/dashboard/") && (
              <Link
                href={pathname}
                onClick={onClose}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all bg-blue-50 text-blue-700"
              >
                <LayoutDashboard className="h-5 w-5 shrink-0" strokeWidth={1.5} />
                <span>Dashboard</span>
              </Link>
            )}

            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                  item.active
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <item.icon className="h-5 w-5 shrink-0" strokeWidth={1.5} />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>

          {/* Sign Out + User Info */}
          <div className="border-t border-slate-200 p-3 space-y-2">
            <button
              onClick={() => {
                handleSignOut();
                onClose?.();
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all text-red-500 hover:bg-red-50 hover:text-red-700"
            >
              <LogOut className="h-5 w-5 shrink-0" strokeWidth={1.5} />
              <span>Sign Out</span>
            </button>

            <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
              <div className="h-7 w-7 shrink-0 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-medium">
                {user?.email?.[0]?.toUpperCase() || "U"}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-medium text-slate-900 truncate">
                  {user?.email?.split("@")[0] || "User"}
                </p>
                <p className="text-xs text-slate-500 truncate">
                  {user?.email || ""}
                </p>
              </div>
            </div>
          </div>
        </aside>
      </>
    );
  }

  // Desktop sidebar
  return (
    <aside
      className={cn(
        "hidden md:flex fixed left-0 top-0 z-30 h-full flex-col border-r border-slate-200 bg-white transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo */}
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

      {/* Navigation Items */}
      <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
        {pathname.startsWith("/dashboard/") && (
          <Link
            href={pathname}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all bg-blue-50 text-blue-700",
              collapsed && "justify-center px-2"
            )}
            title={collapsed ? "Dashboard" : undefined}
          >
            <LayoutDashboard className="h-5 w-5 shrink-0" strokeWidth={1.5} />
            <span
              className={cn(
                "whitespace-nowrap transition-all",
                collapsed ? "w-0 overflow-hidden opacity-0" : "w-auto opacity-100"
              )}
            >
              Dashboard
            </span>
          </Link>
        )}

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

      {/* Sign Out */}
      <div className="border-t border-slate-200 p-3 space-y-2">
        <button
          onClick={handleSignOut}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all text-red-500 hover:bg-red-50 hover:text-red-700",
            collapsed && "justify-center px-2"
          )}
          title={collapsed ? "Sign Out" : undefined}
        >
          <LogOut className="h-5 w-5 shrink-0" strokeWidth={1.5} />
          <span
            className={cn(
              "whitespace-nowrap transition-all",
              collapsed ? "w-0 overflow-hidden opacity-0" : "w-auto opacity-100"
            )}
          >
            Sign Out
          </span>
        </button>

        {/* User Info */}
        <div
          className={cn(
            "flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5",
            collapsed && "justify-center px-2"
          )}
        >
          <div className="h-7 w-7 shrink-0 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-medium">
            {user?.email?.[0]?.toUpperCase() || "U"}
          </div>
          <div
            className={cn(
              "whitespace-nowrap overflow-hidden transition-all",
              collapsed ? "w-0 opacity-0" : "w-auto opacity-100"
            )}
          >
            <p className="text-sm font-medium text-slate-900 truncate">
              {user?.email?.split("@")[0] || "User"}
            </p>
            <p className="text-xs text-slate-500 truncate">
              {user?.email || ""}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}