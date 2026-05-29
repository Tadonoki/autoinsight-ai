-- ============================================================
-- SUPABASE AUTH SCHEMA MIGRATION
-- Adds user_id columns and RLS policies for AutoInsight AI
-- ============================================================

-- 1. Add user_id to dashboard_results
ALTER TABLE IF EXISTS dashboard_results
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_dashboard_results_user_id ON dashboard_results(user_id);

-- 2. Add user_id to datasets
ALTER TABLE IF EXISTS datasets
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_datasets_user_id ON datasets(user_id);

-- 3. Add user_id to ai_dashboard_configs
ALTER TABLE IF EXISTS ai_dashboard_configs
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_ai_dashboard_configs_user_id ON ai_dashboard_configs(user_id);

-- 4. Add user_id to ai_insights
ALTER TABLE IF EXISTS ai_insights
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_ai_insights_user_id ON ai_insights(user_id);

-- 5. Enable Row Level Security on all tables
ALTER TABLE IF EXISTS dashboard_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS datasets ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS dataset_columns ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS ai_dashboard_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS ai_insights ENABLE ROW LEVEL SECURITY;

-- 6. Drop existing policies if they exist (to avoid duplicates)
DROP POLICY IF EXISTS "Users can only see their own dashboards" ON dashboard_results;
DROP POLICY IF EXISTS "Users can insert their own dashboards" ON dashboard_results;
DROP POLICY IF EXISTS "Users can update their own dashboards" ON dashboard_results;
DROP POLICY IF EXISTS "Users can delete their own dashboards" ON dashboard_results;
DROP POLICY IF EXISTS "Users can only see their own datasets" ON datasets;
DROP POLICY IF EXISTS "Users can insert their own datasets" ON datasets;
DROP POLICY IF EXISTS "Users can only see their own dataset columns" ON dataset_columns;
DROP POLICY IF EXISTS "Users can only see their own AI configs" ON ai_dashboard_configs;
DROP POLICY IF EXISTS "Users can insert their own AI configs" ON ai_dashboard_configs;
DROP POLICY IF EXISTS "Users can only see their own insights" ON ai_insights;
DROP POLICY IF EXISTS "Users can insert their own insights" ON ai_insights;

-- 7. RLS Policies for dashboard_results
CREATE POLICY "Users can only see their own dashboards"
  ON dashboard_results FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own dashboards"
  ON dashboard_results FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own dashboards"
  ON dashboard_results FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own dashboards"
  ON dashboard_results FOR DELETE
  USING (user_id = auth.uid());

-- 8. RLS Policies for datasets
CREATE POLICY "Users can only see their own datasets"
  ON datasets FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own datasets"
  ON datasets FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- 9. RLS Policies for dataset_columns
CREATE POLICY "Users can only see their own dataset columns"
  ON dataset_columns FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM datasets
      WHERE datasets.id = dataset_columns.dataset_id
      AND datasets.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own dataset columns"
  ON dataset_columns FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM datasets
      WHERE datasets.id = dataset_columns.dataset_id
      AND datasets.user_id = auth.uid()
    )
  );

-- 10. RLS Policies for ai_dashboard_configs
CREATE POLICY "Users can only see their own AI configs"
  ON ai_dashboard_configs FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own AI configs"
  ON ai_dashboard_configs FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own AI configs"
  ON ai_dashboard_configs FOR UPDATE
  USING (user_id = auth.uid());

-- 11. RLS Policies for ai_insights
CREATE POLICY "Users can only see their own insights"
  ON ai_insights FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own insights"
  ON ai_insights FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- 12. Service role bypass (for backend operations)
-- Service role already bypasses RLS by default in Supabase
-- This ensures the admin client can still read/write all data

-- ============================================================
-- STORAGE BUCKET POLICIES
-- ============================================================

-- Allow users to read their own files
DROP POLICY IF EXISTS "Users can read their own CSV uploads" ON storage.objects;
CREATE POLICY "Users can read their own CSV uploads"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'csv-uploads'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Allow users to upload their own files
DROP POLICY IF EXISTS "Users can upload their own CSV files" ON storage.objects;
CREATE POLICY "Users can upload their own CSV files"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'csv-uploads'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );