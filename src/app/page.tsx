"use client";

import React from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth/auth-context";
import {
  ArrowRight,
  BarChart3,
  Upload,
  Sparkles,
  Zap,
  Bot,
  TrendingUp,
  PieChart,
  LineChart,
  LayoutDashboard,
  CheckCircle2,
  Shield,
  Download,
  FileSpreadsheet,
  Users,
  ShoppingCart,
  DollarSign,
  Package,
  BarChart4,
  Database,
  Target,
  Lightbulb,
  Eye,
} from "lucide-react";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" as const },
  },
};

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" as const },
  },
};

const features = [
  {
    title: "Smart CSV Inspection",
    description: "Auto-detects column types, identifies numbers, categories, and dates. Counts rows, detects missing values, and generates summary statistics.",
    icon: FileSpreadsheet,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
  },
  {
    title: "Automatic KPI Detection",
    description: "AI analyzes your dataset structure and automatically recommends the most relevant KPIs and metrics for your business domain.",
    icon: Target,
    color: "text-violet-600",
    bgColor: "bg-violet-50",
  },
  {
    title: "Dynamic Chart Generation",
    description: "Line, bar, pie, area, and scatter charts generated automatically based on your data patterns. No manual configuration needed.",
    icon: BarChart4,
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
  },
  {
    title: "AI Insights & Recommendations",
    description: "Receive natural language insights and actionable recommendations powered by AI, tailored to your specific dataset and business needs.",
    icon: Lightbulb,
    color: "text-amber-600",
    bgColor: "bg-amber-50",
  },
  {
    title: "Data Quality Score",
    description: "Automatic detection of missing values, duplicates, and inconsistencies. Get a clear quality score for every dataset you upload.",
    icon: Shield,
    color: "text-rose-600",
    bgColor: "bg-rose-50",
  },
  {
    title: "Export Dashboard as Image",
    description: "Export your complete dashboard as a high-resolution PNG image with a clean, professional layout. Perfect for reports and presentations.",
    icon: Download,
    color: "text-cyan-600",
    bgColor: "bg-cyan-50",
  },
  {
    title: "Dashboard History",
    description: "Access all your previously generated dashboards. Browse, revisit, and export past analyses anytime with full history tracking.",
    icon: Database,
    color: "text-indigo-600",
    bgColor: "bg-indigo-50",
  },
  {
    title: "Secure User Accounts",
    description: "Your data is stored securely with Supabase authentication and row-level security. Only you can access your uploaded files and dashboards.",
    icon: Users,
    color: "text-slate-600",
    bgColor: "bg-slate-50",
  },
];

const useCases = [
  {
    title: "Sales Analytics",
    description: "Analyze revenue trends, conversion rates, and sales performance across regions and product lines.",
    icon: DollarSign,
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
  },
  {
    title: "Customer Analytics",
    description: "Understand customer behavior, churn patterns, and segment performance from your CRM data.",
    icon: Users,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
  },
  {
    title: "HR Analytics",
    description: "Track headcount, turnover rates, department metrics, and workforce trends from HR reports.",
    icon: BarChart3,
    color: "text-violet-600",
    bgColor: "bg-violet-50",
  },
  {
    title: "Marketing Analytics",
    description: "Measure campaign performance, ROI, lead generation, and channel effectiveness with ease.",
    icon: TrendingUp,
    color: "text-rose-600",
    bgColor: "bg-rose-50",
  },
  {
    title: "Inventory Analytics",
    description: "Monitor stock levels, turnover rates, and supply chain metrics from inventory spreadsheets.",
    icon: Package,
    color: "text-amber-600",
    bgColor: "bg-amber-50",
  },
  {
    title: "Finance Reports",
    description: "Generate financial summaries, expense breakdowns, and budget analysis from your accounting data.",
    icon: PieChart,
    color: "text-cyan-600",
    bgColor: "bg-cyan-50",
  },
];

const howItWorks = [
  {
    step: "01",
    title: "Upload CSV",
    description: "Drag and drop your CSV file or browse to select it. AutoInsight supports files up to 5MB with automatic preview.",
    icon: Upload,
  },
  {
    step: "02",
    title: "AI Analyzes Your Data",
    description: "Our AI engine inspects column types, detects patterns, checks data quality, and selects the best visualizations for your data.",
    icon: Bot,
  },
  {
    step: "03",
    title: "Get Dashboard & Insights",
    description: "Receive a fully interactive dashboard with KPI cards, charts, and AI-generated business insights in seconds.",
    icon: LayoutDashboard,
  },
];

const chartBars = [54, 72, 46, 88, 61, 79, 67, 92];

export default function LandingPage() {
  const { user } = useAuth();
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0.8]);
  const heroScale = useTransform(scrollYProgress, [0, 0.2], [1, 0.98]);

  const isLoggedIn = !!user;

  const ctaHref = isLoggedIn ? "/upload" : "/register";
  const secondaryCtaHref = isLoggedIn ? "/upload" : "/register";

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      <Navbar />

      {/* Hero Section */}
      <motion.section
        style={{ opacity: heroOpacity, scale: heroScale }}
        className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28"
      >
        {/* Decorative background shapes */}
        <div className="absolute inset-0 bg-gradient-to-b from-blue-50/50 via-white to-white pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-gradient-to-b from-blue-100/40 via-violet-100/20 to-transparent rounded-full blur-3xl" />
        <div className="absolute top-40 -left-32 w-72 h-72 bg-blue-200/20 rounded-full blur-3xl" />
        <div className="absolute top-60 -right-32 w-80 h-80 bg-violet-200/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-1/3 w-64 h-64 bg-emerald-200/10 rounded-full blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="mx-auto max-w-4xl text-center"
          >
            <motion.div variants={itemVariants} className="mb-6">
              <Badge className="px-4 py-1.5 text-sm font-medium bg-blue-50 text-blue-700 border-blue-200 rounded-full shadow-sm">
                <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                AI-Powered Analytics Platform
              </Badge>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl leading-[1.1]"
            >
              Turn any CSV into an{" "}
              <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
                AI-powered dashboard
              </span>
              .
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="mt-6 text-lg leading-relaxed text-slate-500 sm:text-xl max-w-3xl mx-auto"
            >
              AutoInsight analyzes your dataset, detects KPIs, generates charts, finds insights, and lets you export reports instantly.
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="mt-10 flex items-center justify-center"
            >
              <Link href={ctaHref}>
                <Button size="lg" className="h-12 px-8 text-base gap-2 rounded-xl shadow-lg shadow-blue-600/20 hover:shadow-xl hover:shadow-blue-600/30 transition-all duration-300">
                  <Upload className="h-5 w-5" />
                  Start Analyzing CSV
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </motion.div>

            <motion.p
              variants={itemVariants}
              className="mt-3 text-sm text-slate-400"
            >
              Upload your first CSV — get insights in seconds
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="mt-8 flex flex-wrap items-center justify-center gap-3 text-sm"
            >
              <Badge variant="secondary" className="px-3 py-1.5 text-slate-500 border-slate-200 bg-slate-50/80 gap-1.5">
                <Sparkles className="h-3 w-3 text-blue-500" />
                AI-generated dashboards
              </Badge>
              <Badge variant="secondary" className="px-3 py-1.5 text-slate-500 border-slate-200 bg-slate-50/80 gap-1.5">
                <Target className="h-3 w-3 text-violet-500" />
                Smart KPI detection
              </Badge>
              <Badge variant="secondary" className="px-3 py-1.5 text-slate-500 border-slate-200 bg-slate-50/80 gap-1.5">
                <Download className="h-3 w-3 text-emerald-500" />
                Export as image
              </Badge>
              <Badge variant="secondary" className="px-3 py-1.5 text-slate-500 border-slate-200 bg-slate-50/80 gap-1.5">
                <Shield className="h-3 w-3 text-amber-500" />
                Secure with Supabase
              </Badge>
            </motion.div>
          </motion.div>

          {/* Premium Dashboard Preview Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }}
            className="mt-16 relative"
          >
            <div className="absolute -inset-x-4 -inset-y-4 bg-gradient-to-b from-blue-100/20 via-violet-100/10 to-transparent rounded-3xl blur-2xl" />
            <div className="relative rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10 overflow-hidden">
              {/* Mockup toolbar */}
              <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <div className="h-3 w-3 rounded-full bg-red-400" />
                    <div className="h-3 w-3 rounded-full bg-yellow-400" />
                    <div className="h-3 w-3 rounded-full bg-emerald-400" />
                  </div>
                  <span className="text-xs text-slate-400 font-mono">dashboard — sales-analysis.csv</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="text-[10px] px-2 py-0.5 bg-blue-50 text-blue-600 border-blue-200">
                    <Sparkles className="h-2.5 w-2.5 mr-1" />
                    AI-Generated
                  </Badge>
                </div>
              </div>

              {/* Mockup body */}
              <div className="p-5 sm:p-6 bg-white space-y-5">
                {/* KPI Cards row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: "Total Revenue", value: "$12.4M", change: "+12.5%", trend: "up", color: "bg-blue-50" },
                    { label: "Active Customers", value: "48,291", change: "+8.3%", trend: "up", color: "bg-violet-50" },
                    { label: "Conversion Rate", value: "3.2%", change: "+1.1%", trend: "up", color: "bg-emerald-50" },
                    { label: "Avg. Order Value", value: "$247", change: "+4.2%", trend: "up", color: "bg-amber-50" },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className={`rounded-xl ${kpi.color} p-4 border border-slate-100`}
                    >
                      <p className="text-xs text-slate-500 font-medium mb-1">{kpi.label}</p>
                      <p className="text-xl sm:text-2xl font-bold text-slate-900">{kpi.value}</p>
                      <p className="text-xs text-emerald-600 mt-1 font-medium">{kpi.change}</p>
                    </div>
                  ))}
                </div>

                {/* Charts + Insights row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {/* Line chart mockup - SVG */}
                  <div className="lg:col-span-2 rounded-xl border border-slate-100 p-4">
                    <div className="flex items-center gap-2 mb-4">
                      <LineChart className="h-4 w-4 text-blue-500" />
                      <span className="text-sm font-medium text-slate-700">Monthly Revenue Trend</span>
                    </div>
                    <div className="w-full aspect-[2/1] max-h-48">
                      <svg
                        viewBox="0 0 600 240"
                        preserveAspectRatio="xMidYMid meet"
                        className="w-full h-full"
                      >
                        {/* Grid lines */}
                        <line x1="60" y1="30" x2="580" y2="30" stroke="#f1f5f9" strokeWidth="1" />
                        <line x1="60" y1="72" x2="580" y2="72" stroke="#f1f5f9" strokeWidth="1" />
                        <line x1="60" y1="114" x2="580" y2="114" stroke="#f1f5f9" strokeWidth="1" />
                        <line x1="60" y1="156" x2="580" y2="156" stroke="#f1f5f9" strokeWidth="1" />
                        <line x1="60" y1="198" x2="580" y2="198" stroke="#f1f5f9" strokeWidth="1" />

                        {/* Y-axis labels */}
                        <text x="52" y="34" textAnchor="end" fontSize="10" fill="#94a3b8">$100k</text>
                        <text x="52" y="76" textAnchor="end" fontSize="10" fill="#94a3b8">$75k</text>
                        <text x="52" y="118" textAnchor="end" fontSize="10" fill="#94a3b8">$50k</text>
                        <text x="52" y="160" textAnchor="end" fontSize="10" fill="#94a3b8">$25k</text>
                        <text x="52" y="202" textAnchor="end" fontSize="10" fill="#94a3b8">$0</text>

                        {/* Gradient definition */}
                        <defs>
                          <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.25" />
                            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.02" />
                          </linearGradient>
                        </defs>

                        {/* Data points (deterministic) */}
                        {(() => {
                          const points = [
                            { x: 60, y: 108 },   // Jan - $50k
                            { x: 107, y: 78 },    // Feb - $65k
                            { x: 155, y: 66 },    // Mar - $70k
                            { x: 202, y: 42 },    // Apr - $82k
                            { x: 250, y: 30 },    // May - $90k
                            { x: 297, y: 54 },    // Jun - $75k
                            { x: 345, y: 36 },    // Jul - $86k
                            { x: 392, y: 18 },    // Aug - $94k
                            { x: 440, y: 48 },    // Sep - $78k
                            { x: 487, y: 60 },    // Oct - $72k
                            { x: 535, y: 42 },    // Nov - $82k
                            { x: 580, y: 20 },    // Dec - $92k
                          ];

                          const areaPath = points.map((p, i) =>
                            `${i === 0 ? "M" : "L"}${p.x},${p.y}`
                          ).join(" ") + ` L${points[points.length - 1].x},198 L${points[0].x},198 Z`;

                          const linePath = points.map((p, i) =>
                            `${i === 0 ? "M" : "L"}${p.x},${p.y}`
                          ).join(" ");

                          const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
                          const values = ["$50k", "$65k", "$70k", "$82k", "$90k", "$75k", "$86k", "$94k", "$78k", "$72k", "$82k", "$92k"];

                          return (
                            <>
                              {/* Area fill */}
                              <path d={areaPath} fill="url(#areaGradient)" />
                              {/* Line */}
                              <path d={linePath} fill="none" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                              {/* Points + tooltips */}
                              {points.map((p, i) => (
                                <g key={i}>
                                  <circle cx={p.x} cy={p.y} r="3.5" fill="white" stroke="#3b82f6" strokeWidth="2" />
                                  <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="9" fill="#3b82f6" fontWeight="500">{values[i]}</text>
                                </g>
                              ))}
                              {/* X-axis labels */}
                              {months.map((m, i) => (
                                <text key={i} x={points[i].x} y="220" textAnchor="middle" fontSize="10" fill="#94a3b8">{m}</text>
                              ))}
                            </>
                          );
                        })()}
                      </svg>
                    </div>
                  </div>

                  {/* Insights panel mockup */}
                  <div className="rounded-xl border border-slate-100 p-4 bg-gradient-to-br from-slate-50/50 to-white">
                    <div className="flex items-center gap-2 mb-3">
                      <Bot className="h-4 w-4 text-violet-500" />
                      <span className="text-sm font-medium text-slate-700">AI Insights</span>
                    </div>
                    <div className="space-y-3">
                      <div className="bg-white rounded-lg p-3 border border-slate-100">
                        <p className="text-[11px] font-semibold text-slate-800 mb-0.5">Revenue growing steadily</p>
                        <p className="text-[11px] text-slate-500 leading-relaxed">Q3 revenue increased 18.2% driven by enterprise segment expansion.</p>
                      </div>
                      <div className="bg-white rounded-lg p-3 border border-slate-100">
                        <p className="text-[11px] font-semibold text-slate-800 mb-0.5">Top product category</p>
                        <p className="text-[11px] text-slate-500 leading-relaxed">Electronics represents 34% of total revenue, up 7% from last quarter.</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom row: Recommendations + Data Quality */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-slate-100 p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Lightbulb className="h-4 w-4 text-amber-500" />
                      <span className="text-sm font-medium text-slate-700">Recommendations</span>
                    </div>
                    <div className="space-y-2">
                      {[
                        "Focus marketing spend on top-performing channels",
                        "Investigate dip in Q2 customer retention rates",
                      ].map((rec) => (
                        <div key={rec} className="flex items-start gap-2 text-xs text-slate-600">
                          <span className="shrink-0 flex h-5 w-5 items-center justify-center rounded bg-amber-50 text-amber-600 text-[10px] font-bold">→</span>
                          {rec}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl border border-slate-100 p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Shield className="h-4 w-4 text-emerald-500" />
                      <span className="text-sm font-medium text-slate-700">Data Quality Score</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-3xl font-bold text-emerald-600">92</span>
                      <span className="text-xs text-slate-500 leading-relaxed">
                        /100 — Missing values: 24, Duplicates: 3, Unique columns: 8
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {/* How It Works Section */}
      <section className="py-24 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-16"
          >
            <motion.div variants={itemVariants}>
              <Badge className="mb-4 px-4 py-1.5 text-sm font-medium bg-emerald-50 text-emerald-700 border-emerald-200 rounded-full">
                Simple Process
              </Badge>
            </motion.div>
            <motion.h2
              variants={itemVariants}
              className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
            >
              How it works
            </motion.h2>
            <motion.p
              variants={itemVariants}
              className="mt-4 text-lg text-slate-500 max-w-2xl mx-auto"
            >
              Three simple steps to transform your CSV data into a professional analytics dashboard.
            </motion.p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {howItWorks.map((step, index) => (
              <motion.div
                key={step.step}
                variants={itemVariants}
                custom={index}
                className="relative group"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 text-white text-xl font-bold mb-6 shadow-lg shadow-blue-200 group-hover:shadow-xl group-hover:shadow-blue-300 group-hover:scale-105 transition-all duration-300">
                    <step.icon className="h-7 w-7" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-3">
                    {step.title}
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed max-w-xs">
                    {step.description}
                  </p>
                </div>
                {index < howItWorks.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-[calc(50%+3rem)] w-[calc(100%-6rem)] h-px border-t-2 border-dashed border-slate-300" />
                )}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-16"
          >
            <motion.div variants={itemVariants}>
              <Badge className="mb-4 px-4 py-1.5 text-sm font-medium bg-blue-50 text-blue-700 border-blue-200 rounded-full">
                <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                Powerful Features
              </Badge>
            </motion.div>
            <motion.h2
              variants={itemVariants}
              className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
            >
              Everything you need to analyze your data
            </motion.h2>
            <motion.p
              variants={itemVariants}
              className="mt-4 text-lg text-slate-500 max-w-2xl mx-auto"
            >
              From upload to insights in minutes. AutoInsight handles the heavy lifting so you can focus on what matters.
            </motion.p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                variants={itemVariants}
                custom={index}
              >
                <Card className="h-full border-slate-200 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-100/50 transition-all duration-300 group">
                  <CardContent className="p-5">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${feature.bgColor} ${feature.color} mb-4 group-hover:scale-110 transition-transform duration-300`}
                    >
                      <feature.icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="py-24 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-16"
          >
            <motion.div variants={itemVariants}>
              <Badge className="mb-4 px-4 py-1.5 text-sm font-medium bg-violet-50 text-violet-700 border-violet-200 rounded-full">
                Use Cases
              </Badge>
            </motion.div>
            <motion.h2
              variants={itemVariants}
              className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
            >
              Works with any dataset
            </motion.h2>
            <motion.p
              variants={itemVariants}
              className="mt-4 text-lg text-slate-500 max-w-2xl mx-auto"
            >
              From sales to HR, AutoInsight adapts to your data and generates relevant dashboards automatically.
            </motion.p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {useCases.map((useCase, index) => (
              <motion.div
                key={useCase.title}
                variants={itemVariants}
                custom={index}
              >
                <Card className="h-full border-slate-200 hover:border-violet-200 hover:shadow-lg hover:shadow-violet-100/50 transition-all duration-300 group">
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${useCase.bgColor} ${useCase.color} group-hover:scale-110 transition-transform duration-300`}
                      >
                        <useCase.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900 mb-1">
                          {useCase.title}
                        </h3>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          {useCase.description}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* AI Insight Preview */}
      <section className="py-24 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
          >
            <motion.div variants={fadeInUp}>
              <Badge className="mb-4 px-4 py-1.5 text-sm font-medium bg-violet-50 text-violet-700 border-violet-200 rounded-full">
                <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                AI-Generated Insights
              </Badge>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Business insights, written by AI
              </h2>
              <p className="mt-4 text-lg text-slate-500 leading-relaxed">
                AutoInsight AI doesn't just show charts. It reads your data and writes clear,
                actionable business insights that help you make better decisions.
              </p>
              <ul className="mt-8 space-y-4">
                {[
                  "Detects trends and patterns in your data",
                  "Identifies top-performing categories",
                  "Flags potential anomalies and outliers",
                  "Provides actionable recommendations",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-slate-600">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              variants={fadeInUp}
              className="space-y-4"
            >
              {[
                { title: "Revenue growing steadily across segments", content: "Q3 revenue increased 18.2% year-over-year, driven primarily by the enterprise segment which grew 24%. Small business segment showed 11% growth." },
                { title: "Customer retention improving monthly", content: "Monthly retention rate improved from 89% to 93% over the past quarter. The improvement is most noticeable in the SaaS product line." },
                { title: "Top product category identified", content: "Electronics category represents 34% of total revenue, up 7% from last quarter. Recommend increasing inventory allocation to this category." },
              ].map((insight) => (
                <Card
                  key={insight.title}
                  className="border-slate-200 hover:border-slate-300 hover:shadow-md transition-all duration-200"
                >
                  <CardContent className="p-5">
                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                        <TrendingUp className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-slate-900 mb-1">
                          {insight.title}
                        </h4>
                        <p className="text-sm text-slate-500 leading-relaxed">
                          {insight.content}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-24 bg-gradient-to-br from-blue-600 via-blue-700 to-violet-700 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-400/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        <div className="absolute top-1/3 left-1/4 w-48 h-48 bg-violet-300/10 rounded-full blur-3xl" />

        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
          >
            <motion.div variants={itemVariants}>
              <Badge className="mb-6 px-4 py-1.5 text-sm font-medium bg-white/10 text-white border-white/20 rounded-full">
                <Zap className="h-3.5 w-3.5 mr-1.5" />
                Get Started Free
              </Badge>
            </motion.div>
            <motion.h2
              variants={itemVariants}
              className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl"
            >
              Ready to turn your CSV into insights?
            </motion.h2>
            <motion.p
              variants={itemVariants}
              className="mt-6 text-lg text-blue-100 max-w-2xl mx-auto leading-relaxed"
            >
              Upload your first CSV and get an AI-powered dashboard with insights in seconds. No credit card required.
            </motion.p>
            <motion.div
              variants={itemVariants}
              className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link href={ctaHref}>
                <Button
                  size="lg"
                  className="h-12 px-8 text-base gap-2 rounded-xl bg-white text-blue-700 hover:bg-blue-50 shadow-xl shadow-black/10 hover:shadow-2xl hover:shadow-black/20 transition-all duration-300"
                >
                  <Upload className="h-5 w-5" />
                  Get Started Free
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-600">
                <BarChart3 className="h-4.5 w-4.5 text-white" strokeWidth={2.5} />
              </div>
              <span className="text-sm font-semibold text-slate-900">AutoInsight AI</span>
            </div>
            <p className="text-sm text-slate-400">
              Built with Next.js, TypeScript, Tailwind CSS, and shadcn/ui
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}