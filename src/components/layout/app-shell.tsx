"use client";

import React from "react";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { AppTopbar } from "@/components/layout/app-topbar";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50 overflow-x-hidden">
      {/* Desktop sidebar */}
      <AppSidebar />

      {/* Mobile drawer sidebar */}
      <AppSidebar
        mobile
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex flex-1 flex-col md:pl-64 w-full max-w-full transition-all duration-300">
        <AppTopbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 w-full max-w-full overflow-x-hidden">
          <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}