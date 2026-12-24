-- =====================================================
-- Migration 5: Resources (notifications / important documents) that the
-- admin can upload from the backend, shown to everyone on /resources
-- Run this ONCE in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run
-- =====================================================

create table if not exists public.resources (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  file_url text not null,
  storage_path text not null,
  is_published boolean default true,
  display_order int default 0,
  created_at timestamptz default now()
);

alter table public.resources enable row level security;

create policy "Anyone can view published resources"
  on public.resources for select
  using (is_published = true or exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

create policy "Admins can manage resources"
  on public.resources for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

-- =====================================================
-- Done. The file upload itself is handled server-side (service role), so no
-- storage bucket policies are needed - the bucket is created automatically
-- on first upload from the admin panel.
-- =====================================================
