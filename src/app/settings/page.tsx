"use client";

import React from "react";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/lib/auth/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import {
  User,
  Mail,
  Calendar,
  Shield,
  LogOut,
  ChevronLeft,
  BarChart3,
} from "lucide-react";
import Link from "next/link";

export default function SettingsPage() {
  const { user, signOut, loading } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  if (loading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
            <p className="text-sm text-slate-500">Loading settings...</p>
          </div>
        </div>
      </AppShell>
    );
  }

  if (!user) {
    router.push("/signin?redirect=/settings");
    return null;
  }

  return (
    <AppShell>
      <div className="space-y-6 max-w-full overflow-x-hidden">
          {/* Profile Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
                  <User className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Profile</CardTitle>
                  <CardDescription>
                    Your account information and details
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4 rounded-lg bg-slate-50 p-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white text-lg font-semibold">
                  {user.email?.[0]?.toUpperCase() || "U"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900">
                    {user.email?.split("@")[0] || "User"}
                  </p>
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <Mail className="h-3 w-3" />
                    <span className="truncate">{user.email}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-lg border border-slate-200 p-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                    <Calendar className="h-3.5 w-3.5" />
                    Member Since
                  </div>
                  <p className="text-sm font-medium text-slate-900">
                    {user.created_at
                      ? new Date(user.created_at).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })
                      : "N/A"}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 p-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                    <Shield className="h-3.5 w-3.5" />
                    Account Status
                  </div>
                  <p className="text-sm font-medium text-emerald-600">Active</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account Actions */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50">
                  <LogOut className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Account Actions</CardTitle>
                  <CardDescription>
                    Sign out or manage your session
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-red-100 bg-red-50/50 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-900">
                      Sign Out
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      You will be redirected to the home page after signing out.
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSignOut}
                    className="border-red-200 text-red-600 hover:bg-red-100 hover:text-red-700 shrink-0"
                  >
                    <LogOut className="h-4 w-4 mr-1.5" />
                    Sign Out
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* About Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50">
                  <BarChart3 className="h-5 w-5 text-violet-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">About AutoInsight AI</CardTitle>
                  <CardDescription>
                    Version and platform information
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3">
                <span className="text-slate-500">Version</span>
                <span className="font-medium text-slate-900">1.0.0</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3">
                <span className="text-slate-500">AI Provider</span>
                <span className="font-medium text-slate-900">OpenAI GPT-4o</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3">
                <span className="text-slate-500">Database</span>
                <span className="font-medium text-slate-900">Supabase</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3">
                <span className="text-slate-500">Framework</span>
                <span className="font-medium text-slate-900">Next.js</span>
              </div>
            </CardContent>
          </Card>
      </div>
    </AppShell>
  );
}
