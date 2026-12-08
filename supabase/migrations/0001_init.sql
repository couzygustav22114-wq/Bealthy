-- ════════════════════════════════════════════════════════════════════════════
-- BEALTHY — initial schema (Supabase / PostgreSQL 15+)
--
-- Every table has Row Level Security enabled. The rules in short:
--   • Personal wellbeing data (tests, mood, training, meditation, academy, goals,
--     settings, saved articles) is OWNER-ONLY. Admins cannot read it either.
--   • Roles live in user_profiles.role and can only be changed by an admin.
--   • Specialists see only their own appointments; admins manage everything else.
--   • Specialist documents go to a PRIVATE storage bucket readable by admins only.
--   • Community posts are read through the community_feed view, which never
--     exposes user ids and hides the author's name on anonymous posts.
--
-- Apply with:  supabase db push   (or paste into the SQL editor)
-- Each table maps to a demo-mode localStorage store in src/lib/store/*.
-- ════════════════════════════════════════════════════════════════════════════

create extension if not exists pgcrypto;

-- ── Helpers ─────────────────────────────────────────────────────────────────

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ── Profiles & roles ────────────────────────────────────────────────────────

create table public.user_profiles (
  id               uuid primary key references auth.users (id) on delete cascade,
  full_name        text not null default '' check (char_length(full_name) <= 80),
  role             text not null default 'user' check (role in ('user', 'specialist', 'admin')),
  birth_year       smallint check (birth_year between 1900 and 2100),
  guardian_consent boolean not null default false,
  locale           text not null default 'mn' check (locale in ('mn', 'en')),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create trigger user_profiles_updated before update on public.user_profiles
  for each row execute function public.set_updated_at();

-- SECURITY DEFINER so policies can check the caller's role without recursing into RLS.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_profiles where id = auth.uid() and role = 'admin');
$$;

-- New auth user → profile. The role is ALWAYS 'user' here; it is never taken from
-- sign-up metadata, so nobody can register as an admin.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.user_profiles (id, full_name, birth_year, guardian_consent)
  values (
    new.id,
    coalesce(left(new.raw_user_meta_data ->> 'full_name', 80), ''),
    nullif(new.raw_user_meta_data ->> 'birth_year', '')::smallint,
    coalesce((new.raw_user_meta_data ->> 'guardian_consent')::boolean, false)
  );
  insert into public.user_settings (user_id) values (new.id);
  return new;
end $$;

alter table public.user_profiles enable row level security;
create policy "profiles: read own" on public.user_profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles: update own" on public.user_profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles: admin update" on public.user_profiles for update using (public.is_admin());
-- Column privileges: users may edit their name, birth year and language, never their role.
revoke update on public.user_profiles from authenticated;
grant update (full_name, birth_year, locale) on public.user_profiles to authenticated;
-- Admins change roles through this function (checked inside), not by direct UPDATE.
create or replace function public.set_user_role(target uuid, new_role text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if new_role not in ('user', 'specialist', 'admin') then raise exception 'invalid role'; end if;
  update public.user_profiles set role = new_role where id = target;
end $$;
revoke all on function public.set_user_role(uuid, text) from public;
grant execute on function public.set_user_role(uuid, text) to authenticated;

-- ── Personal settings ───────────────────────────────────────────────────────

create table public.user_settings (
  user_id                uuid primary key references auth.users (id) on delete cascade,
  email_notifications    boolean not null default false,
  share_anonymous_stats  boolean not null default false,
  reminders              boolean not null default false,
  updated_at             timestamptz not null default now()
);
create trigger user_settings_updated before update on public.user_settings
  for each row execute function public.set_updated_at();

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Owner-only wellbeing data ───────────────────────────────────────────────

create table public.test_results (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  test_slug  text not null,
  score      numeric not null,
  max_score  numeric not null,
  traits     jsonb,
  meta       jsonb,
  created_at timestamptz not null default now()
);
create index test_results_user_idx on public.test_results (user_id, created_at desc);

create table public.mood_entries (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  entry_date date not null,
  mood       smallint not null check (mood between 1 and 5),
  factors    smallint[] not null default '{}',
  note       text check (char_length(note) <= 1000),
  created_at timestamptz not null default now(),
  unique (user_id, entry_date)
);

create table public.training_sessions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  game       text not null check (game in ('memory', 'attention', 'pattern', 'logic', 'daily')),
  score      integer not null check (score >= 0),
  level      smallint,
  created_at timestamptz not null default now()
);
create index training_sessions_user_idx on public.training_sessions (user_id, created_at desc);

create table public.meditation_sessions (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  technique  text not null,
  cycles     smallint not null check (cycles > 0),
  seconds    integer not null check (seconds >= 0),
  created_at timestamptz not null default now()
);

create table public.academy_progress (
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  course_slug  text not null,
  lesson_slug  text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, course_slug, lesson_slug)
);

create table public.goals (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  text       text not null check (char_length(text) between 1 and 200),
  done_on    date[] not null default '{}',
  created_at timestamptz not null default now()
);

create table public.saved_articles (
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  article_slug text not null,
  created_at   timestamptz not null default now(),
  primary key (user_id, article_slug)
);

do $$
declare t text;
begin
  foreach t in array array['user_settings', 'test_results', 'mood_entries', 'training_sessions',
                           'meditation_sessions', 'academy_progress', 'goals', 'saved_articles']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "owner only" on public.%I for all using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
end $$;

-- ── Specialists ─────────────────────────────────────────────────────────────

create table public.specialists (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid unique references auth.users (id) on delete set null,
  slug          text not null unique check (slug ~ '^[a-z0-9-]+$'),
  full_name     text not null,
  specialty     text not null,
  title         jsonb not null default '{}'::jsonb,       -- {"en": "...", "mn": "..."}
  bio           jsonb not null default '{}'::jsonb,
  languages     text[] not null default '{mn}',
  consult_types text[] not null default '{online}' check (consult_types <@ array['online', 'in-person', 'phone']),
  price_mnt     integer check (price_mnt >= 0),
  location      text,
  photo_path    text,
  is_verified   boolean not null default false,
  verified_at   timestamptz,
  is_demo       boolean not null default false,
  is_published  boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create trigger specialists_updated before update on public.specialists
  for each row execute function public.set_updated_at();

create or replace function public.my_specialist_id()
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.specialists where user_id = auth.uid() limit 1;
$$;

-- Verification is an admin action with its own audit fields.
create or replace function public.set_specialist_verified(target uuid, verified boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  update public.specialists
     set is_verified = verified, verified_at = case when verified then now() else null end
   where id = target;
end $$;
revoke all on function public.set_specialist_verified(uuid, boolean) from public;
grant execute on function public.set_specialist_verified(uuid, boolean) to authenticated;

alter table public.specialists enable row level security;
create policy "specialists: public read" on public.specialists for select using (is_published or user_id = auth.uid() or public.is_admin());
create policy "specialists: admin write" on public.specialists for all using (public.is_admin()) with check (public.is_admin());
create policy "specialists: edit own profile" on public.specialists for update using (user_id = auth.uid()) with check (user_id = auth.uid());
-- Specialists may edit their own text, never their verification, visibility or account link.
create or replace function public.specialists_protect()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    new.user_id := old.user_id;
    new.slug := old.slug;
    new.is_verified := old.is_verified;
    new.verified_at := old.verified_at;
    new.is_published := old.is_published;
    new.is_demo := old.is_demo;
  end if;
  return new;
end $$;
create trigger specialists_protect before update on public.specialists
  for each row execute function public.specialists_protect();

create table public.specialist_availability (
  id            uuid primary key default gen_random_uuid(),
  specialist_id uuid not null references public.specialists (id) on delete cascade,
  weekday       smallint not null check (weekday between 0 and 6),   -- 0 = Sunday
  start_time    time not null,
  end_time      time not null check (end_time > start_time),
  slot_minutes  smallint not null default 50 check (slot_minutes between 15 and 180)
);
alter table public.specialist_availability enable row level security;
create policy "availability: public read" on public.specialist_availability for select using (true);
create policy "availability: own or admin" on public.specialist_availability for all
  using (specialist_id = public.my_specialist_id() or public.is_admin())
  with check (specialist_id = public.my_specialist_id() or public.is_admin());

-- ── Appointments ────────────────────────────────────────────────────────────

create table public.appointments (
  id             uuid primary key default gen_random_uuid(),
  specialist_id  uuid not null references public.specialists (id) on delete restrict,
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  consult_type   text not null check (consult_type in ('online', 'in-person', 'phone')),
  starts_at      timestamptz not null,
  minutes        smallint not null default 50 check (minutes between 15 and 180),
  status         text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'paid', 'refunded')),
  contact_name   text not null,
  contact_email  text not null,
  contact_phone  text,
  note           text check (char_length(note) <= 1000),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create trigger appointments_updated before update on public.appointments
  for each row execute function public.set_updated_at();
-- One active booking per specialist per start time: the database, not the UI, prevents double booking.
create unique index appointments_no_double_booking on public.appointments (specialist_id, starts_at)
  where status in ('pending', 'confirmed');

alter table public.appointments enable row level security;
create policy "appointments: read" on public.appointments for select
  using (user_id = auth.uid() or specialist_id = public.my_specialist_id() or public.is_admin());
create policy "appointments: book" on public.appointments for insert
  with check (user_id = auth.uid() and status = 'pending' and payment_status = 'unpaid' and starts_at > now());
create policy "appointments: client cancels" on public.appointments for update
  using (user_id = auth.uid()) with check (user_id = auth.uid() and status = 'cancelled');
create policy "appointments: specialist updates status" on public.appointments for update
  using (specialist_id = public.my_specialist_id()) with check (specialist_id = public.my_specialist_id());
create policy "appointments: admin" on public.appointments for all using (public.is_admin()) with check (public.is_admin());
-- payment_status is only changed server-side by the payment provider's webhook (service role).
revoke update on public.appointments from authenticated;
grant update (status, note) on public.appointments to authenticated;

-- ── Specialist applications & private documents ─────────────────────────────

create table public.specialist_applications (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  full_name      text not null,
  email          text not null,
  phone          text,
  profession     text not null,
  license_number text not null,
  years          smallint not null check (years between 0 and 60),
  organization   text,
  languages      text[] not null default '{mn}',
  bio            text check (char_length(bio) <= 600),
  status         text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  review_note    text,
  reviewed_by    uuid references auth.users (id),
  reviewed_at    timestamptz,
  created_at     timestamptz not null default now()
);
create table public.application_documents (
  id             uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.specialist_applications (id) on delete cascade,
  kind           text not null check (kind in ('license', 'diploma')),
  storage_path   text not null,     -- path inside the private 'specialist-documents' bucket
  file_name      text not null,
  size_bytes     integer not null check (size_bytes <= 10485760),
  created_at     timestamptz not null default now()
);

alter table public.specialist_applications enable row level security;
create policy "applications: submit own" on public.specialist_applications for insert
  with check (user_id = auth.uid() and status = 'pending' and reviewed_by is null);
create policy "applications: read own or admin" on public.specialist_applications for select
  using (user_id = auth.uid() or public.is_admin());
create policy "applications: admin review" on public.specialist_applications for update
  using (public.is_admin()) with check (public.is_admin());

alter table public.application_documents enable row level security;
create policy "documents: attach to own application" on public.application_documents for insert
  with check (exists (select 1 from public.specialist_applications a where a.id = application_id and a.user_id = auth.uid()));
create policy "documents: admin read" on public.application_documents for select using (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('specialist-documents', 'specialist-documents', false, 10485760,
        array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
-- Uploads go to "<user id>/<file>"; only admins can read or delete them.
create policy "spec docs: upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'specialist-documents' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "spec docs: admin read" on storage.objects for select
  using (bucket_id = 'specialist-documents' and public.is_admin());
create policy "spec docs: admin delete" on storage.objects for delete
  using (bucket_id = 'specialist-documents' and public.is_admin());

-- ── Community ───────────────────────────────────────────────────────────────

create table public.community_posts (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title         text not null check (char_length(title) between 3 and 120),
  body          text not null check (char_length(body) between 10 and 4000),
  category      text not null default 'general' check (category in ('general', 'study', 'stress', 'sleep', 'neuro', 'habits')),
  is_anonymous  boolean not null default false,
  is_pinned     boolean not null default false,
  is_hidden     boolean not null default false,
  flag          text check (flag in ('crisis')),
  reports_count integer not null default 0,
  created_at    timestamptz not null default now()
);
create table public.community_replies (
  id            uuid primary key default gen_random_uuid(),
  post_id       uuid not null references public.community_posts (id) on delete cascade,
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  body          text not null check (char_length(body) between 2 and 2000),
  is_anonymous  boolean not null default false,
  is_hidden     boolean not null default false,
  flag          text check (flag in ('crisis')),
  reports_count integer not null default 0,
  created_at    timestamptz not null default now()
);
create table public.community_reports (
  id          uuid primary key default gen_random_uuid(),
  post_id     uuid not null references public.community_posts (id) on delete cascade,
  reply_id    uuid references public.community_replies (id) on delete cascade,
  reporter_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique nulls not distinct (reporter_id, post_id, reply_id)
);

-- Non-admins cannot pin, pre-hide others' work, or fake report counts.
create or replace function public.community_sanitize()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    new.reports_count := 0;
    if tg_table_name = 'community_posts' then new.is_pinned := false; end if;
    -- crisis-flagged content is held back for moderation
    new.is_hidden := new.flag is not null;
  end if;
  return new;
end $$;
create trigger community_posts_sanitize before insert on public.community_posts
  for each row execute function public.community_sanitize();
create trigger community_replies_sanitize before insert on public.community_replies
  for each row execute function public.community_sanitize();

-- Each report bumps the counter; three reports hide the item until a moderator decides.
create or replace function public.community_on_report()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.reply_id is null then
    update public.community_posts set reports_count = reports_count + 1,
      is_hidden = is_hidden or reports_count + 1 >= 3 where id = new.post_id;
  else
    update public.community_replies set reports_count = reports_count + 1,
      is_hidden = is_hidden or reports_count + 1 >= 3 where id = new.reply_id;
  end if;
  return new;
end $$;
create trigger community_reports_count after insert on public.community_reports
  for each row execute function public.community_on_report();

alter table public.community_posts enable row level security;
alter table public.community_replies enable row level security;
alter table public.community_reports enable row level security;
-- Base tables: authors see their own rows, admins see all. Everyone else reads community_feed.
create policy "posts: own or admin" on public.community_posts for select using (user_id = auth.uid() or public.is_admin());
create policy "posts: create own" on public.community_posts for insert with check (user_id = auth.uid());
create policy "posts: delete own" on public.community_posts for delete using (user_id = auth.uid());
create policy "posts: moderate" on public.community_posts for update using (public.is_admin()) with check (public.is_admin());
create policy "replies: own or admin" on public.community_replies for select using (user_id = auth.uid() or public.is_admin());
create policy "replies: create own" on public.community_replies for insert with check (user_id = auth.uid());
create policy "replies: delete own" on public.community_replies for delete using (user_id = auth.uid());
create policy "replies: moderate" on public.community_replies for update using (public.is_admin()) with check (public.is_admin());
create policy "reports: create" on public.community_reports for insert with check (
  reporter_id = auth.uid()
  and not exists (select 1 from public.community_posts p where p.id = post_id and p.user_id = auth.uid() and reply_id is null)
);
create policy "reports: admin read" on public.community_reports for select using (public.is_admin());

-- Public feed views: owner privileges (bypass base-table RLS) but expose no user ids,
-- and the author's name only for non-anonymous content.
create view public.community_feed as
  select p.id, p.title, p.body, p.category, p.is_pinned, p.created_at,
         case when p.is_anonymous then null else nullif(pr.full_name, '') end as author_name,
         (p.user_id = auth.uid()) as is_mine,
         p.is_hidden, p.flag,
         (select count(*) from public.community_replies r where r.post_id = p.id and not r.is_hidden) as reply_count
  from public.community_posts p
  left join public.user_profiles pr on pr.id = p.user_id
  where not p.is_hidden or p.user_id = auth.uid();
create view public.community_reply_feed as
  select r.id, r.post_id, r.body, r.created_at,
         case when r.is_anonymous then null else nullif(pr.full_name, '') end as author_name,
         (r.user_id = auth.uid()) as is_mine,
         r.is_hidden, r.flag
  from public.community_replies r
  left join public.user_profiles pr on pr.id = r.user_id
  where not r.is_hidden or r.user_id = auth.uid();
revoke all on public.community_feed, public.community_reply_feed from anon, authenticated;
grant select on public.community_feed, public.community_reply_feed to anon, authenticated;

-- ── Editorial content (admin CMS) ───────────────────────────────────────────
-- The launch content ships in code (src/content). These tables let editors add and
-- review articles later without a deploy.

create table public.articles (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9-]+$'),
  section     text not null check (section in ('brain-science', 'psychology', 'growth', 'wellness')),
  title       jsonb not null,                 -- {"en": "...", "mn": "..."}
  summary     jsonb not null default '{}'::jsonb,
  body        jsonb not null default '{}'::jsonb,
  reference_ids text[] not null default '{}',
  status      text not null default 'draft' check (status in ('draft', 'in_review', 'published')),
  reviewed_by uuid references auth.users (id),
  reviewed_at timestamptz,
  published_at timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  -- "Professionally reviewed" requires a named reviewer.
  check (status <> 'published' or reviewed_by is not null)
);
create trigger articles_updated before update on public.articles
  for each row execute function public.set_updated_at();
alter table public.articles enable row level security;
create policy "articles: public read published" on public.articles for select using (status = 'published' or public.is_admin());
create policy "articles: admin write" on public.articles for all using (public.is_admin()) with check (public.is_admin());

-- ── Contact & newsletter (write-only for visitors) ──────────────────────────

create table public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 2 and 80),
  email      text not null check (char_length(email) <= 254),
  subject    text not null,
  message    text not null check (char_length(message) between 10 and 4000),
  locale     text check (locale in ('mn', 'en')),
  handled    boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.contact_messages enable row level security;
create policy "contact: anyone can send" on public.contact_messages for insert to anon, authenticated with check (handled = false);
create policy "contact: admin" on public.contact_messages for select using (public.is_admin());
create policy "contact: admin update" on public.contact_messages for update using (public.is_admin()) with check (public.is_admin());

create table public.newsletter_subscribers (
  id           uuid primary key default gen_random_uuid(),
  email        text not null unique check (char_length(email) <= 254),
  locale       text not null default 'mn' check (locale in ('mn', 'en')),
  consent_at   timestamptz not null default now(),
  confirmed_at timestamptz,          -- set after double opt-in
  unsubscribed_at timestamptz
);
alter table public.newsletter_subscribers enable row level security;
create policy "newsletter: subscribe" on public.newsletter_subscribers for insert to anon, authenticated
  with check (confirmed_at is null and unsubscribed_at is null);
create policy "newsletter: admin" on public.newsletter_subscribers for select using (public.is_admin());

-- ── Account deletion ────────────────────────────────────────────────────────
-- "Delete all my data" in Dashboard → Privacy settings should call this. Wellbeing tables cascade
-- from auth.users, so this clears the data while keeping the login; deleting the
-- auth user itself is done server-side with the service role.
create or replace function public.delete_my_data()
returns void language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in'; end if;
  delete from public.test_results where user_id = uid;
  delete from public.mood_entries where user_id = uid;
  delete from public.training_sessions where user_id = uid;
  delete from public.meditation_sessions where user_id = uid;
  delete from public.academy_progress where user_id = uid;
  delete from public.goals where user_id = uid;
  delete from public.saved_articles where user_id = uid;
end $$;
revoke all on function public.delete_my_data() from public;
grant execute on function public.delete_my_data() to authenticated;
