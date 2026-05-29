"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-context";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";

const pageTitles: Record<string, string> = {
  "/upload": "Upload CSV",
  "/history": "Dashboard History",
  "/settings": "Settings",
};

const pageDescriptions: Record<string, string> = {
  "/upload": "Upload your CSV file and let AI analyze it automatically",
  "/history": "View and manage your previously uploaded datasets and dashboards",
  "/settings": "Manage your account and preferences",
};

interface AppTopbarProps {
  onMenuClick?: () => void;
}

export function AppTopbar({ onMenuClick }: AppTopbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();

  // Get title based on current path
  const getTitle = () => {
    if (pathname.startsWith("/dashboard/")) return "Dashboard";
    return pageTitles[pathname] || "";
  };

  const getDescription = () => {
    if (pathname.startsWith("/dashboard/")) return "AI-generated dashboard from your data";
    return pageDescriptions[pathname] || "";
  };

  const showUploadButton = pathname !== "/upload" && !pathname.startsWith("/dashboard/");

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur-xl">
      <div className="flex items-center gap-3 px-6 py-3">
        {/* Mobile hamburger menu */}
        <button
          onClick={onMenuClick}
          className="md:hidden flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          aria-label="Open sidebar menu"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-semibold text-slate-900 truncate">
            {getTitle()}
          </h1>
          <p className="text-sm text-slate-500 truncate">
            {getDescription()}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 ml-4">
          {showUploadButton && (
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => router.push("/upload")}
            >
              <Upload className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Upload CSV</span>
            </Button>
          )}

          {/* User info */}
          {user && (
            <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
              <div className="hidden sm:flex flex-col items-end">
                <p className="text-xs font-medium text-slate-700 truncate max-w-[120px]">
                  {user.email?.split("@")[0] || "User"}
                </p>
                <p className="text-[10px] text-slate-400 truncate max-w-[120px]">
                  {user.email || ""}
                </p>
              </div>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white text-xs font-medium">
                {user.email?.[0]?.toUpperCase() || "U"}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
