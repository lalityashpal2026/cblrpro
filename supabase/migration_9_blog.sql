-- =====================================================
-- Migration 9: Blog / Articles section
-- Run this ONCE in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run
-- (Run this AFTER schema.sql and the earlier migrations have already been run)
-- =====================================================

create table if not exists public.blog_posts (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  slug text not null unique,
  excerpt text,
  content text not null,
  is_published boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.blog_posts enable row level security;

create policy "Anyone can view published posts"
  on public.blog_posts for select
  using (is_published = true or exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

create policy "Admins can manage blog posts"
  on public.blog_posts for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

-- =====================================================
-- Done.
-- =====================================================
