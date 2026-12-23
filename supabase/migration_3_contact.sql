-- =====================================================
-- Migration 3: Contact details, social links, offline centre, and inquiries
-- Run this ONCE in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run
-- (Run this AFTER migration_2_plans.sql)
-- =====================================================

-- 1. New site_settings for socials + office address
insert into public.site_settings (key, value) values
  ('social_instagram', ''),
  ('social_telegram', ''),
  ('social_youtube', ''),
  ('office_address', '')
on conflict (key) do nothing;

-- 2. Inquiries table — stores every "Book a Free Counselling Call" submission
create table if not exists public.inquiries (
  id uuid default gen_random_uuid() primary key,
  full_name text not null,
  phone text not null,
  message text,
  created_at timestamptz default now()
);

alter table public.inquiries enable row level security;

create policy "Anyone can submit an inquiry"
  on public.inquiries for insert
  with check (true);

create policy "Admins can view inquiries"
  on public.inquiries for select
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

-- =====================================================
-- Done.
-- =====================================================
