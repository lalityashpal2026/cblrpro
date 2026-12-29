-- =====================================================
-- Migration 6: Split resources into two separate lists
--   audience = 'public'   -> shown on the main website /resources page, no login needed
--   audience = 'students' -> shown only inside the logged-in Student Dashboard
--
-- Run this ONCE in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run
-- IMPORTANT: run this BEFORE deploying the matching website code.
-- All resources uploaded so far stay on the public page (default = 'public').
-- =====================================================

alter table public.resources
  add column if not exists audience text not null default 'public'
  check (audience in ('public', 'students'));

-- Replace the old "anyone can view" rule so student-only rows stay hidden from
-- visitors who are not logged in.
drop policy if exists "Anyone can view published resources" on public.resources;

drop policy if exists "View published resources by audience" on public.resources;

create policy "View published resources by audience"
  on public.resources for select
  using (
    (is_published = true and audience = 'public')
    or (is_published = true and audience = 'students' and auth.uid() is not null)
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
  );

-- The "Admins can manage resources" policy from migration 5 stays as it is.
-- Student files go into a private storage bucket called "student-resources",
-- which the website creates automatically on the first student upload.
