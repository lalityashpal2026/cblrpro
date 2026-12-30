-- Fix: the public "Anyone can view published posts" policy referenced
-- public.profiles (to also let admins preview drafts). The anon role has
-- no SELECT grant on profiles, so that reference made the whole policy
-- check error out for anonymous visitors, hiding published posts from
-- the public blog page entirely.
--
-- Fix: split into two separate SELECT policies. Postgres OR's multiple
-- policies together automatically, so this keeps the same end behaviour
-- (public sees published posts, admins see everything) without the
-- public-facing check ever touching the profiles table.

drop policy if exists "Anyone can view published posts" on public.blog_posts;

create policy "Public can view published posts"
  on public.blog_posts for select
  using (is_published = true);

create policy "Admins can view all posts"
  on public.blog_posts for select
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));
