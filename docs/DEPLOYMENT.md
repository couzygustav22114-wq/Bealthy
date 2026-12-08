# Deployment

The site deploys to **Vercel** as a standard Next.js 16 app. It also builds and runs anywhere Node.js 20.9+ runs (`npm run build && npm run start`).

Nothing has been deployed or pushed yet. Every step below is yours to run.

## 1. Before you deploy

```bash
npm install
npx tsc --noEmit
npm run lint
npm run build
```

All four passed at the end of phase 6 (no warnings).

## 2. Put the code in a Git repository

Vercel deploys from GitHub, GitLab or Bitbucket. `.gitignore` already excludes `node_modules`, `.next` and every `.env*` file except `.env.example`.

```bash
git init
git add .
git commit -m "BEALTHY initial version"
# create an empty private repository on GitHub, then:
git remote add origin https://github.com/<you>/bealthy.git
git push -u origin main
```

## 3. Supabase (optional, but needed for real accounts)

1. Create a project at supabase.com (choose a region close to Mongolia, for example Singapore or Tokyo).
2. Apply `supabase/migrations/0001_init.sql` (SQL Editor, or `supabase db push`).
3. Authentication → URL Configuration: Site URL = `https://<your-domain>`; Redirect URLs = `https://<your-domain>/**` and `http://localhost:3000/**`.
4. Authentication → SMTP Settings: add your own SMTP for production confirmation emails.
5. Copy the Project URL and anon public key from Project Settings → API.
6. After the first sign-up, make yourself admin (`docs/DATABASE.md`).

Never put the **service-role** key in a `NEXT_PUBLIC_` variable or in client code.

## 4. Vercel

1. vercel.com → Add New → Project → import the repository. Framework preset: Next.js. Build command and output stay default.
2. Environment variables (Project → Settings → Environment Variables):

| Variable | Value | Needed for |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://<your-domain>` | canonical links, sitemap, robots |
| `NEXT_PUBLIC_SUPABASE_URL` | from Supabase | accounts, contact, newsletter |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | from Supabase | accounts, contact, newsletter |
| `ANTHROPIC_API_KEY` | from platform.claude.com/settings/keys | AI assistant (a Console sign-in cannot be used on Vercel) |
| `NEXT_PUBLIC_BRAIN_MODEL_URL` | optional GLB URL | 3D explorer model |

   `NEXT_PUBLIC_*` values are baked in at build time: redeploy after changing them.
3. Deploy. Then add your domain under Project → Settings → Domains.

## 5. After the first deploy

- Open `/mn`, `/en`, `/sitemap.xml` and `/robots.txt`.
- Register, confirm the email, sign in, open the dashboard.
- Make yourself admin and open `/mn/admin`; the overview shows which integrations are configured.
- Send the contact form and check `contact_messages` in Supabase.
- If the AI key is set, ask the assistant one question and check the Claude Console usage page. Set a monthly spend limit there.

## Launch checklist (must be done before real users)

These are not code tasks, and the site must not go public without them:

- [ ] **Legal**: privacy policy, terms and disclaimer are drafts. Fill in the operator's legal name, registration number and address, and have a lawyer in Mongolia review them against the Law on Personal Data Protection.
- [ ] **Crisis lines**: re-verify 103 and 108 (`src/config/crisis.ts`) shortly before launch.
- [ ] **Specialists**: remove the demo profiles (`src/content/specialists.ts`) and list only real, verified professionals.
- [ ] **Assessments**: replace unofficial Mongolian translations of PHQ-9 / GAD-7 / PSS with validated versions, or keep the "unofficial translation" notice. Confirm PSS licensing for commercial use.
- [ ] **Articles**: have each article reviewed by a qualified person and record the reviewer.
- [ ] **AI**: shared rate limit and Console spend limit (see `docs/INTEGRATIONS.md`).
- [ ] **Data layer**: wire per-user data to Supabase before promising that data syncs across devices.

Details for each: `docs/CONTENT_AND_SAFETY.md`.
