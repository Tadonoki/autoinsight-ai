-- AutoInsight AI - Supabase Database Schema
-- Run this SQL in your Supabase SQL Editor to create all required tables

-- ============================================
-- 1. Dashboard Results Table
-- ============================================
CREATE TABLE IF NOT EXISTS dashboard_results (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL DEFAULT 'Untitled Dashboard',
  description TEXT DEFAULT '',
  dataset_type TEXT DEFAULT 'unknown',
  status TEXT DEFAULT 'processing' CHECK (status IN ('completed', 'processing', 'failed', 'uploaded')),
  file_name TEXT DEFAULT '',
  file_size BIGINT DEFAULT 0,
  row_count INTEGER DEFAULT 0,
  column_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS (Row Level Security)
ALTER TABLE dashboard_results ENABLE ROW LEVEL SECURITY;

-- Allow public read access for authenticated users
CREATE POLICY "Enable read access for all users" ON dashboard_results
  FOR SELECT USING (true);

-- Allow public insert access for all users
CREATE POLICY "Enable insert access for all users" ON dashboard_results
  FOR INSERT WITH CHECK (true);

-- Allow public update access for all users
CREATE POLICY "Enable update access for all users" ON dashboard_results
  FOR UPDATE USING (true);

-- ============================================
-- 2. Datasets Table
-- ============================================
CREATE TABLE IF NOT EXISTS datasets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  dashboard_id UUID REFERENCES dashboard_results(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_size BIGINT DEFAULT 0,
  row_count INTEGER DEFAULT 0,
  column_count INTEGER DEFAULT 0,
  total_missing_values INTEGER DEFAULT 0,
  duplicate_rows INTEGER DEFAULT 0,
  quality_score INTEGER DEFAULT 100,
  storage_path TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE datasets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users" ON datasets
  FOR SELECT USING (true);

CREATE POLICY "Enable insert access for all users" ON datasets
  FOR INSERT WITH CHECK (true);

-- ============================================
-- 3. Dataset Columns Table
-- ============================================
CREATE TABLE IF NOT EXISTS dataset_columns (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  dataset_id UUID REFERENCES datasets(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  detected_type TEXT DEFAULT 'text' CHECK (detected_type IN ('number', 'date', 'category', 'text', 'identifier', 'boolean')),
  missing_count INTEGER DEFAULT 0,
  unique_count INTEGER DEFAULT 0,
  sample_values JSONB DEFAULT '[]',
  min_value DOUBLE PRECISION,
  max_value DOUBLE PRECISION,
  avg_value DOUBLE PRECISION,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE dataset_columns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users" ON dataset_columns
  FOR SELECT USING (true);

CREATE POLICY "Enable insert access for all users" ON dataset_columns
  FOR INSERT WITH CHECK (true);

-- ============================================
-- 4. AI Dashboard Configs Table
-- ============================================
CREATE TABLE IF NOT EXISTS ai_dashboard_configs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  dashboard_id UUID REFERENCES dashboard_results(id) ON DELETE CASCADE,
  dashboard_title TEXT DEFAULT '',
  dataset_type TEXT DEFAULT '',
  kpi_config JSONB DEFAULT '[]',
  chart_config JSONB DEFAULT '[]',
  insight_config JSONB DEFAULT '[]',
  recommendation_config JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE ai_dashboard_configs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users" ON ai_dashboard_configs
  FOR SELECT USING (true);

CREATE POLICY "Enable insert access for all users" ON ai_dashboard_configs
  FOR INSERT WITH CHECK (true);

-- ============================================
-- 5. AI Insights Table
-- ============================================
CREATE TABLE IF NOT EXISTS ai_insights (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  dashboard_id UUID REFERENCES dashboard_results(id) ON DELETE CASCADE,
  title TEXT DEFAULT '',
  description TEXT DEFAULT '',
  severity TEXT DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'success')),
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE ai_insights ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enable read access for all users" ON ai_insights
  FOR SELECT USING (true);

CREATE POLICY "Enable insert access for all users" ON ai_insights
  FOR INSERT WITH CHECK (true);

-- ============================================
-- 6. Storage Bucket
-- ============================================
-- Create a storage bucket for CSV file uploads
-- Run this in the Supabase Dashboard under Storage > Create Bucket
-- Bucket name: csv-uploads
-- Make it public for reading

-- Or run this SQL:
INSERT INTO storage.buckets (id, name, public)
VALUES ('csv-uploads', 'csv-uploads', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public access to the bucket
CREATE POLICY "Give public access to csv-uploads" ON storage.objects
  FOR SELECT USING (bucket_id = 'csv-uploads');

CREATE POLICY "Allow public upload to csv-uploads" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'csv-uploads');

-- ============================================
-- Indexes for performance
-- ============================================
CREATE INDEX IF NOT EXISTS idx_dashboard_results_created_at ON dashboard_results(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_datasets_dashboard_id ON datasets(dashboard_id);
CREATE INDEX IF NOT EXISTS idx_dataset_columns_dataset_id ON dataset_columns(dataset_id);
CREATE INDEX IF NOT EXISTS idx_ai_dashboard_configs_dashboard_id ON ai_dashboard_configs(dashboard_id);
CREATE INDEX IF NOT EXISTS idx_ai_insights_dashboard_id ON ai_insights(dashboard_id);