-- =====================================================
-- Migration 2: Multi-plan pricing (F-Card Pro Batch + G-Card Fast-Track)
-- Run this ONCE in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run
-- (Run this AFTER the original schema.sql has already been run)
-- =====================================================

-- Add plan_type to subscriptions (which plan the student bought)
alter table public.subscriptions
  add column if not exists plan_type text default 'fcard_pro';
-- plan_type values: 'fcard_pro' | 'gcard_fasttrack'

-- Add exam_type to tests (which plan(s) can access this test)
alter table public.tests
  add column if not exists exam_type text default 'both';
-- exam_type values: 'fcard' | 'gcard' | 'both'

-- Site settings for the two paid plans (admin-editable later)
insert into public.site_settings (key, value) values
  ('fcard_price', '4999'),
  ('fcard_duration_months', '6'),
  ('gcard_price', '2499'),
  ('gcard_duration_months', '3')
on conflict (key) do nothing;

-- =====================================================
-- Done. No need to touch is_admin again if you already set it.
-- =====================================================
