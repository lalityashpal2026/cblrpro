-- =====================================================
-- Migration 8: Folders inside Sectional Tests
-- Run this ONCE in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run
-- (Run this AFTER schema.sql and the earlier migrations have already been run)
-- =====================================================

-- Each sectional test can now belong to a folder (e.g. "Customs Act",
-- "FTP", "Valuation"...). Admin types the folder name when creating the
-- test; tests with the same folder name are grouped together on the
-- student dashboard. Combined / Previous Year tests ignore this column.
alter table public.tests
  add column if not exists folder_name text;

-- =====================================================
-- Done.
-- =====================================================
