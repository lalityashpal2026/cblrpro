-- Migration 7: one device at a time per student account.
-- Run once in Supabase -> SQL Editor (safe to run again).
-- A new login on a second device is refused while the first is in use (seen in the last 10 minutes);
-- the student may choose "log out the other device". Admins are not limited.

create table if not exists public.device_sessions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  session_id uuid not null,
  seen_at timestamptz not null default now()
);

-- no policies = nobody reads/writes it directly; only the function below can
alter table public.device_sessions enable row level security;

create or replace function public.claim_device_session(p_force boolean default false)
returns text
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  uid uuid := auth.uid();
  sid uuid;
  cur public.device_sessions%rowtype;
begin
  if uid is null then
    return 'skipped';
  end if;

  begin
    sid := nullif(auth.jwt() ->> 'session_id', '')::uuid;
  exception when others then
    sid := null;
  end;
  if sid is null then
    return 'skipped';
  end if;

  -- Admins can use any number of devices
  if exists (select 1 from public.profiles where id = uid and is_admin) then
    return 'skipped';
  end if;

  -- This session must still exist (it may have been logged out or replaced)
  if not exists (select 1 from auth.sessions where id = sid) then
    return 'ended';
  end if;

  insert into public.device_sessions (user_id, session_id, seen_at)
  values (uid, sid, now())
  on conflict (user_id) do nothing;

  select * into cur from public.device_sessions where user_id = uid for update;

  if cur.session_id = sid
     or p_force
     or cur.seen_at < now() - interval '10 minutes'
     or not exists (select 1 from auth.sessions where id = cur.session_id) then
    update public.device_sessions set session_id = sid, seen_at = now() where user_id = uid;
    -- log out every other device of this student
    delete from auth.sessions where user_id = uid and id <> sid;
    return 'ok';
  end if;

  -- Another device is active: refuse this one and remove its session
  delete from auth.sessions where id = sid;
  return 'busy';
end;
$$;

revoke all on function public.claim_device_session(boolean) from public, anon;
grant execute on function public.claim_device_session(boolean) to authenticated;
