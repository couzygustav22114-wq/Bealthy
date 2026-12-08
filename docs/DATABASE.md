# Database (Supabase / PostgreSQL)

The whole schema is one migration: `supabase/migrations/0001_init.sql`. Every table has Row Level Security (RLS) turned on.

The RLS rules were tested on a local PostgreSQL 16 with stand-ins for Supabase's `auth` and `storage` schemas: signup role, role changes, owner-only data, the anonymous community feed, contact write-only, storage folders, booking status, payment status, double booking, reports and `delete_my_data` all behaved as described below. Test it again on a real Supabase project before launch.

## Apply it

Either:

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

or open **Supabase → SQL Editor**, paste the file, and run it once on an empty project.

### Make the first admin

Sign up through the site, then in the SQL editor:

```sql
update public.user_profiles set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');
```

After that, admins can change roles from SQL with `select public.set_user_role('<user uuid>', 'specialist');`.

## Principles

- **Personal wellbeing data is owner-only.** Test results, mood, training, meditation, academy progress, goals, saved articles and settings can be read and written only by their owner. Admins cannot read them either.
- **Roles can't be self-assigned.** `handle_new_user` always creates the profile with role `user`; the `role` column is not updatable by users (column grants), only through `set_user_role`, which checks `is_admin()`.
- **Specialists** can edit their own public profile, but `specialists_protect` blocks them from changing `is_verified`, `is_published` or `user_id`. Only an admin can verify (`set_specialist_verified`).
- **Appointments**: a client can only insert a booking that is `pending`, `unpaid` and in the future. Clients can cancel their own; the assigned specialist can update the status; payment status can only be changed with the service role (a payment webhook). The partial unique index `appointments_no_double_booking` makes double booking impossible.
- **Specialist documents** go to the private storage bucket `specialist-documents`. Users can upload only into a folder named after their own user id; only admins can read or delete.
- **Community**: posts and replies are read through the `community_feed` / `community_reply_feed` views, which never expose user ids and hide the author on anonymous posts. A sanitize trigger stops non-admins from pinning posts or faking report counts, and holds back crisis-flagged posts (visible only to their author and admins until a moderator decides). Users cannot report their own posts, can report a post only once, and a post with 3 reports is hidden automatically until a moderator reviews it. Blocking phone numbers and emails inside posts happens in the composer (client side); add a server-side check when the community store is wired to Supabase.
- **Articles** can be published only when `reviewed_by` is set.
- **Contact messages and newsletter sign-ups** are write-only for visitors; only admins can read them.
- **Account deletion**: `delete_my_data()` removes the caller's wellbeing data (tests, mood, training, meditation, academy, goals, saved articles) and keeps the login. Deleting the auth user itself (which cascades to everything else) must be done server-side with the service role; that endpoint is not written yet.

## Tables

| Table | Purpose | Who can read | Who can write |
|---|---|---|---|
| `user_profiles` | name, birth year, guardian consent, locale, role | owner, admin | owner (name/birth year/locale), admin (role via RPC) |
| `user_settings` | preferences | owner | owner |
| `test_results` | questionnaire scores | owner | owner |
| `mood_entries` | mood tracker | owner | owner |
| `training_sessions` | brain-training scores | owner | owner |
| `meditation_sessions` | meditation/breathing log | owner | owner |
| `academy_progress` | lessons completed | owner | owner |
| `goals` | personal goals | owner | owner |
| `saved_articles` | bookmarks | owner | owner |
| `specialists` | public specialist profiles | everyone (published), owner, admin | admin; owner (limited) |
| `specialist_availability` | weekly slots | everyone | owner specialist, admin |
| `appointments` | bookings | client, assigned specialist, admin | see rules above |
| `specialist_applications` | "become a specialist" applications | applicant, admin | applicant (insert), admin (review) |
| `application_documents` | uploaded licence/diploma metadata | admin | applicant (insert) |
| `community_posts`, `community_replies` | discussions | via views | owner (insert/delete), admin (moderate) |
| `community_reports` | reports | admin | signed-in users (not on own posts) |
| `articles` | CMS articles (future) | everyone (published), admin | admin |
| `contact_messages` | contact form | admin | anyone (insert) |
| `newsletter_subscribers` | newsletter | admin | anyone (insert) |

## Functions

| Function | Purpose |
|---|---|
| `is_admin()` | security definer check used by policies |
| `my_specialist_id()` | the caller's specialist row id, used by appointment policies |
| `set_user_role(target, new_role)` | admin-only role change |
| `set_specialist_verified(target, verified)` | admin-only verification |
| `delete_my_data()` | the caller deletes their own personal data |

## Which code uses which table today

The app currently talks to Supabase for **auth/profiles**, **contact_messages** and **newsletter_subscribers** only. The other tables are ready but the stores in `src/lib/store/*` still use localStorage; each store file names the table it maps to. See `docs/INTEGRATIONS.md → Supabase data layer`.
