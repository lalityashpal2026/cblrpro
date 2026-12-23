-- =====================================================
-- Migration 4: Free mock tests (open to any signed-up/logged-in student,
-- no paid plan required)
-- Run this ONCE in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run
-- =====================================================

alter table public.tests
  add column if not exists is_free boolean default false;

-- =====================================================
-- Done.
-- =====================================================
