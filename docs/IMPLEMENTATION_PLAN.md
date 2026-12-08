# Implementation plan and status

Status as of 2026-12-08. ✓ done · ◐ partly done · ○ not started.

## Phase 1 — Foundation ✓

- ✓ Next.js 16 + TypeScript + Tailwind 4, design tokens, light (default) and dark themes
- ✓ MN/EN routing (`/mn`, `/en`), dictionaries, language switcher, locale cookie
- ✓ Navbar with section menus and mobile drawer, footer, animated cursor-following mesh backdrop, page transitions
- ✓ Home page with 3D point-cloud brain hero
- ✓ SEO helpers (metadata, alternates, JSON-LD)

## Phase 2 — Content ✓

- ✓ Four content hubs: psychology, brain science, personal growth, wellness (53 topic pages)
- ✓ Knowledge hub with 8 referenced articles, filters, saved articles
- ✓ Reference list with real, checkable sources only
- ✓ Site search

## Phase 3 — Specialists and booking ✓ (demo data)

- ✓ Specialist directory with filters, profiles (all clearly marked demo)
- ✓ 7-step booking wizard, slot picker, double-booking guard, booking history
- ✓ "Become a specialist" application with document upload UI and admin verification flow
- ○ Real specialists (to be recruited and verified)

## Phase 4 — Accounts, tests, dashboards ✓

- ✓ Login / register (demo mode and Supabase Auth), guardian consent under 16
- ✓ 9 tests with licences shown, PHQ-9 item-9 safety guidance, results history
- ✓ User dashboard: 11 modules (overview, profile, tests, saved, appointments, goals, training, mood, notifications, settings, privacy incl. export/delete data)
- ✓ Admin dashboard: 13 modules, role-gated on client and (with Supabase) on the server

## Phase 5 — Services and 3D ✓

- ✓ Mood tracker, meditation and breathing, brain training (5 games with generated puzzles)
- ✓ AI assistant (Claude, streaming; demo mode from site content; crisis short-circuit)
- ✓ Academy: 4 courses, 24 lessons, progress
- ✓ Community: posts, replies, anonymous posting, contact-detail block, crisis hold, reports → admin moderation
- ✓ 3D brain explorer: 14 regions, labels, camera fly-to, optional GLB model
- ○ Audio/video for guided sessions and lessons (not produced)

## Phase 6 — Production readiness ◐

- ✓ Supabase schema with RLS for every table, tested on local PostgreSQL
- ✓ Contact form and newsletter save to Supabase when configured
- ✓ sitemap.xml (190 URLs), robots.txt, localized 404, error page
- ✓ Production build, type check, lint all clean
- ✓ Accessibility: axe-core on 26 pages × light/dark, no violations
- ✓ Documentation (this folder), `.env.example`
- ◐ Supabase data layer: auth/profile, contact and newsletter are wired; per-user data still in the browser

## Remaining work, in suggested order

1. **Wire per-user data to Supabase** (`docs/INTEGRATIONS.md → Supabase data layer`). Largest remaining code task.
2. **Legal review** of privacy policy, terms, disclaimer; fill in operator details.
3. **Content review**: professional reviewer for each article; validated Mongolian translations of PHQ-9 / GAD-7 / PSS.
4. **Recruit and verify real specialists**; delete demo profiles.
5. **Email** (double opt-in newsletter, contact and booking notifications).
6. **Shared rate limit** for the AI assistant and a Console spend limit; first live AI test.
7. **Payments**, if the business model needs them (QPay or a card processor, webhook-only status updates).
8. Unknown slugs in some dynamic routes render the 404 content with status 200 (they are `noindex`); return a real 404 status when the routes are reworked.
9. Optional: anatomically reviewed GLB brain model; audio for guided meditations; analytics with a privacy-friendly tool and a consent banner.
