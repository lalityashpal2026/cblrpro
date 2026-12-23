-- =====================================================
-- Aspire Academy / CBLR Exam Test Series — Database Schema
-- Run this once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run
-- =====================================================

-- 1. PROFILES (extends Supabase auth.users)
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  full_name text,
  phone text,
  is_admin boolean default false,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Admins can view all profiles"
  on public.profiles for select
  using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
  );

-- auto-create profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'phone');
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- 2. SUBSCRIPTIONS (1-year test-series access)
create table if not exists public.subscriptions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  plan_name text default 'CBLR Test Series',
  plan_type text default 'fcard_pro', -- fcard_pro | gcard_fasttrack
  amount_paid numeric default 4999,
  razorpay_order_id text,
  razorpay_payment_id text,
  status text default 'pending', -- pending | active | expired
  starts_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz default now()
);

alter table public.subscriptions enable row level security;

create policy "Users can view own subscriptions"
  on public.subscriptions for select
  using (auth.uid() = user_id);

create policy "Admins can view all subscriptions"
  on public.subscriptions for select
  using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
  );

-- helper view: does a user currently have active access?
create or replace view public.active_access as
select user_id, max(expires_at) as access_until
from public.subscriptions
where status = 'active' and expires_at > now()
group by user_id;


-- 3. TESTS (sectional + combined)
create table if not exists public.tests (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  category text default 'sectional', -- sectional | combined | previous_year
  exam_type text default 'both', -- fcard | gcard | both
  duration_minutes int not null default 150,
  total_questions int default 0,
  is_published boolean default false,
  display_order int default 0,
  created_at timestamptz default now()
);

alter table public.tests enable row level security;

create policy "Anyone logged in can view published tests"
  on public.tests for select
  using (is_published = true or exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

create policy "Admins can manage tests"
  on public.tests for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));


-- 4. QUESTIONS
create table if not exists public.questions (
  id uuid default gen_random_uuid() primary key,
  test_id uuid references public.tests(id) on delete cascade not null,
  question_text text not null,
  option_a text not null,
  option_b text not null,
  option_c text not null,
  option_d text not null,
  correct_option char(1) not null check (correct_option in ('A','B','C','D')),
  explanation text,
  display_order int default 0,
  created_at timestamptz default now()
);

alter table public.questions enable row level security;

create policy "Admins can manage questions"
  on public.questions for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

create policy "Logged in users can view questions of published tests"
  on public.questions for select
  using (
    exists (select 1 from public.tests t where t.id = test_id and t.is_published = true)
  );


-- 5. TEST ATTEMPTS
create table if not exists public.test_attempts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  test_id uuid references public.tests(id) on delete cascade not null,
  started_at timestamptz default now(),
  submitted_at timestamptz,
  score numeric,
  total_questions int,
  correct_count int,
  wrong_count int,
  unattempted_count int
);

alter table public.test_attempts enable row level security;

create policy "Users can manage own attempts"
  on public.test_attempts for all
  using (auth.uid() = user_id);

create policy "Admins can view all attempts"
  on public.test_attempts for select
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));


-- 6. ANSWERS (per question, per attempt)
create table if not exists public.answers (
  id uuid default gen_random_uuid() primary key,
  attempt_id uuid references public.test_attempts(id) on delete cascade not null,
  question_id uuid references public.questions(id) on delete cascade not null,
  selected_option char(1), -- A/B/C/D or null if unattempted
  is_correct boolean,
  created_at timestamptz default now()
);

alter table public.answers enable row level security;

create policy "Users can manage own answers"
  on public.answers for all
  using (
    exists (select 1 from public.test_attempts a where a.id = attempt_id and a.user_id = auth.uid())
  );


-- 7. SITE SETTINGS (so admin can edit things like price, contact info without code)
create table if not exists public.site_settings (
  key text primary key,
  value text
);

alter table public.site_settings enable row level security;

create policy "Anyone can read settings"
  on public.site_settings for select
  using (true);

create policy "Admins can manage settings"
  on public.site_settings for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

insert into public.site_settings (key, value) values
  ('site_name', 'Aspire Academy'),
  ('exam_name', 'CBLR Exam'),
  ('contact_email', 'info@cblrexam.com'),
  ('contact_phone', ''),
  ('fcard_price', '4999'),
  ('fcard_duration_months', '6'),
  ('gcard_price', '2499'),
  ('gcard_duration_months', '3'),
  ('social_instagram', ''),
  ('social_telegram', ''),
  ('social_youtube', ''),
  ('office_address', '')
on conflict (key) do nothing;

-- 8. INQUIRIES (counselling / "book a call" form submissions)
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
-- After running this, make yourself admin by running (replace with your email):
-- update public.profiles set is_admin = true
-- where id = (select id from auth.users where email = 'YOUR_EMAIL_HERE');
-- =====================================================
