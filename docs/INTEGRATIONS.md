# Integrations

The rule for every outside service: **the site never pretends it is connected.** Each one has a flag in `src/lib/supabase/config.ts`; when the flag is off the feature shows an honest demo state. The admin overview lists the flags.

## Status

| Service | Status | Flag |
|---|---|---|
| Supabase Auth (sign-up, sign-in, roles) | **Done**, turns on with env vars | `supabase` |
| Supabase: contact form, newsletter | **Done**, turns on with env vars | `supabase` |
| Supabase: per-user data (tests, mood, bookings, community, …) | **Not wired** — tables and RLS ready, code still uses localStorage | `userDataInDb` (hard-coded `false`) |
| Supabase Storage (specialist documents) | **Not wired** — bucket and policies ready, form records file names only | — |
| AI assistant (Claude) | **Done**, never called live yet | `ai` |
| Email (notifications, newsletter, contact replies) | **Not implemented** | `email` (hard-coded `false`) |
| Payments | **Not implemented** | `payments` (hard-coded `false`) |
| 3D brain model (GLB) | **Optional**, built-in schematic brain otherwise | `brainModel` |
| Audio / video for meditation and academy | **Not produced** — guided sessions are text + animated breathing | — |
| Analytics | **None** (no tracking scripts) | — |

---

## Supabase Auth — done

1. Create a Supabase project and apply `supabase/migrations/0001_init.sql` (see `docs/DATABASE.md`).
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. In **Authentication → URL Configuration** set the Site URL to your domain and add `http://localhost:3000/**` and `https://<your-domain>/**` to Redirect URLs.
4. Supabase sends sign-up confirmation emails with its built-in mailer, which is rate-limited. For production, add your own SMTP under **Authentication → SMTP Settings**.
5. Make the first admin by SQL (`docs/DATABASE.md`).

The demo role picker disappears automatically once Supabase is configured.

## Supabase data layer — remaining work

Each store in `src/lib/store/` uses `useLocal()` (localStorage) and names its target table in a comment.

| Store / hook | Table(s) |
|---|---|
| `user-data.ts` → test results, mood, training, meditation, academy, goals, saved articles, settings | `test_results`, `mood_entries`, `training_sessions`, `meditation_sessions`, `academy_progress`, `goals`, `saved_articles`, `user_settings` |
| `bookings.ts` | `appointments`, `specialist_availability`, `specialists` |
| `applications.ts` | `specialist_applications`, `application_documents`, storage bucket `specialist-documents` |
| `community.ts` | write: `community_posts`, `community_replies`, `community_reports`; read: views `community_feed`, `community_reply_feed` |

Suggested order of work:

1. Give each store a Supabase branch next to the localStorage one (keep demo mode working when env vars are missing). Use the browser client from `getSupabaseBrowser()`; RLS does the access control.
2. Bookings: insert with `status = 'pending'`, `payment_status = 'unpaid'`. A unique-violation error (`23505`) means the slot was just taken; show the "slot taken" message.
3. Applications: upload files to `specialist-documents/<user id>/…`, then insert `application_documents` rows.
4. Community: read from the views only; add a server-side contact-detail check (today it is in the composer only).
5. Dashboard → Privacy settings → "Delete all my data": call `rpc('delete_my_data')` in addition to clearing localStorage. Full account deletion needs a server route using the service-role key (never expose that key to the browser).
6. Admin modules (verification, appointments, moderation, inbox): read from the tables; admins pass RLS through `is_admin()`.
7. When all of the above is done, set `userDataInDb: isSupabaseConfigured` so the "stored only in this browser" notices go away.

## AI assistant — done

`/api/assistant` (`src/app/api/assistant/route.ts`) streams answers from Claude (`claude-opus-5-5`) with BEALTHY's own articles as context. Safety:

- Crisis phrases (MN + EN, `config/crisis.ts`) are answered with fixed, reviewed text and verified phone lines — the model is not called.
- The system prompt (`src/lib/assistant/system-prompt.ts`) forbids diagnosis and medication advice and tells the model to refer to professionals.
- Messages are not logged or stored. Max 20 messages × 2,000 characters per request.
- **Rate limit caveat:** the per-IP limit (15 requests / 10 min) is in memory, so it resets on each deploy and is per server instance. Before a public launch, move it to a shared store (for example Upstash Redis or a Supabase table) and set a monthly spend limit in the Claude Console.

Without credentials the assistant answers from the site's own content and says it is in demo mode. The AI path has **not been called live yet**: test it once credentials exist.

### Credentials

On your own computer:

```bash
ant auth login   # or set ANTHROPIC_API_KEY
```

`ant auth login` signs you in to a Claude Console account in the browser (no key to create). If you use the sign-in, also put `BEALTHY_AI=on` in `.env.local` so the site switches to AI mode. With a key, `ANTHROPIC_API_KEY` alone is enough. Usage is billed to the Console organization either way.

If you use Claude Code on the same computer: if Claude Code warns that its own `/login` is about to expire or has ended, run `/login` before going on. Otherwise Claude Code can switch to this Console sign-in without asking, which sends the conversation to that Console organization and bills it.

On Vercel (or any server) a sign-in can't be used: create a key at https://platform.claude.com/settings/keys and add it as the `ANTHROPIC_API_KEY` environment variable in the Vercel project settings.

## Email — not implemented

There is no email-sending code. `integrations.email` is hard-coded `false`, so setting `RESEND_API_KEY` changes nothing yet. Today:

- Contact form: saved to `contact_messages` when Supabase is configured; nobody is notified, so check the table (Supabase → Table Editor) or build the admin inbox.
- Newsletter: saved to `newsletter_subscribers` with `confirmed_at = null`. Nobody is emailed.
- Dashboard "email notifications" switch is disabled with an explanation.

To finish: add `src/lib/email.ts` (for example with Resend), send a double opt-in mail for the newsletter and a notification for contact messages and bookings, then set `email: Boolean(process.env.RESEND_API_KEY)`. Verify the sending domain (SPF/DKIM) first.

## Payments — not implemented

No payment provider is connected and the site **never takes payment**. The booking wizard shows prices and records bookings as `unpaid`; it tells the user that payment is not processed online and fees are paid directly to the specialist. To add payments, pick a provider that works in Mongolia (for example QPay or a card processor), create the payment on the server, and set `appointments.payment_status` only from the provider's signed webhook using the service-role key (clients cannot change it — RLS).

## 3D brain model — optional

`/brain-science/explorer` shows a **schematic** point-cloud brain built in code (`components/three/brain-geometry.ts`) with 14 labelled regions. Positions are approximate and the page says so.

To use a real anatomical model instead:

1. Get a GLB under a licence that allows web use (for example a CC-BY model; credit the author on the page) and check it is anatomically reviewed.
2. Export it **uncompressed** (no Draco or Meshopt): the loader is called with compression decoders turned off so the site doesn't download decoders from a third-party CDN. If you need Draco, self-host the decoder in `public/draco/` and pass that path to `useGLTF`.
3. Centre it at the origin, about 2 units wide, facing +X, and host it (Supabase Storage public bucket or `public/models/`).
4. Set `NEXT_PUBLIC_BRAIN_MODEL_URL`. Region hotspots stay where they are, so adjust `position` values in `src/content/brain-regions.ts` to match the model.

If the model fails to load, the schematic brain is shown instead.
