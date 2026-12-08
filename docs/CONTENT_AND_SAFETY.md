# Content and safety

BEALTHY talks about mental health, so the content rules are part of the product, not an afterthought. These rules come from the project brief and are enforced in code where possible.

## Non-negotiable rules

- Never invent medical facts, professional qualifications or scientific citations.
- Never present an online questionnaire as a clinical diagnosis.
- Never claim AI can replace a healthcare professional.
- Never show an unverified phone number as a real contact.
- All demonstration data is clearly labelled as demo.
- Never pretend an outside service is connected when it is not; never take payment without a configured payment provider.
- Respect the licences of standardised assessments.
- Protect minors and always offer crisis guidance where distress may come up.

## Crisis guidance

- Lines in `src/config/crisis.ts`: **103** (emergency medical / ambulance) and **108** (Child Helpline Mongolia), plus the findahelpline.com directory for Mongolia. Verified on 2026-12-08 from the sources named in that file. **Re-verify before launch and every few months.**
- `CrisisBox` appears on the contact page, topic and knowledge pages, the test runner, the mood tracker, the AI assistant and the community.
- Crisis phrases (MN + EN patterns in `crisisPatterns`) short-circuit the AI assistant to a fixed reply, and hold community posts back from public view.
- PHQ-9 item 9 (thoughts of self-harm): any answer above "not at all" shows crisis guidance right on that question (it does not auto-advance, so it is seen) and again on the result page, whatever the total score.
- When adding crisis phrases, test both languages and keep patterns lower-case.

## Assessments

| Test | Source and licence (shown on the test page) |
|---|---|
| Big Five (IPIP mini) | IPIP items are public domain (Donnellan et al., 2006) |
| Perceived Stress Scale | Cohen et al., 1983. Free for non-profit academic and educational use; **confirm licensing before commercial use** |
| GAD-7 | © Pfizer; no permission needed to reproduce, translate, display or distribute |
| PHQ-9 | © Pfizer; no permission needed to reproduce, translate, display or distribute |
| Sleep habits, emotional awareness | Original BEALTHY educational checklists, **not validated** |
| Digit span, Stroop | Original implementations of public-domain task formats |
| Reasoning | Original BEALTHY practice items (one adapts the "bat and ball" problem, Kahneman 2011) |

- The Mongolian wording of PHQ-9, GAD-7 and PSS is an **unofficial, unvalidated translation**, and each page says so. Replace with validated Mongolian versions before any clinical use.
- Result bands use the published cut-offs where they exist (PHQ-9, GAD-7) and are labelled as screening, not diagnosis. PSS bands are common conventions, not clinical cut-offs, and say so.
- Results are stored only for the user (owner-only RLS in Supabase mode, browser-only in demo mode).

## Articles and references

- Launch content lives in `src/content/` (articles, 53 topic pages, academy lessons, FAQ, brain regions).
- Every article lists its references from `src/content/references.ts`. Only real, checkable sources are allowed there; add a DOI or URL for each new one.
- `reviewer` is `null` for every article today and the page shows "not yet reviewed by a professional". Before launch, have a qualified person review each article and fill in the reviewer. The admin overview counts unreviewed articles.
- Brain-region positions in the 3D explorer are schematic and the page says so.

## Specialists

- All profiles in `src/content/specialists.ts` are **fictional demo profiles**, marked `demo: true` and labelled in the UI. Names, prices and schedules are invented for layout only; no reviews or credentials are shown.
- Real specialists join through "Become a specialist". An admin verifies licence and diploma documents before a profile can be published (`set_specialist_verified`, `specialists_protect` in the database).
- Remove all demo profiles before launch.

## Minors

- Registration asks for birth year. Under 16, a parent/guardian consent confirmation is required (checked in the form and stored as `guardian_consent`). There is no lower age limit yet; decide one with your lawyer (many services refuse under-13s).
- Booking requires the user to confirm they are 18+ or have a guardian's consent.
- The child helpline (108) is always listed.

## AI assistant

- Education only: no diagnosis, no medication or treatment advice, encourages professional help (`src/lib/assistant/system-prompt.ts`).
- Answers are grounded in BEALTHY's own articles and link to the sources used.
- Conversations are not logged or stored.
- The page says clearly whether it is in AI mode or demo mode.

## Community

- Posting requires sign-in. Users can post anonymously (name hidden from others; admins can still moderate).
- The composer blocks phone numbers and email addresses.
- Reports: no self-reports, one report per user per post, auto-hide at 3 reports until a moderator decides. Moderation is in the admin dashboard.

## Legal documents

`/legal/privacy`, `/legal/terms` and `/legal/disclaimer` are **draft templates** and show a draft notice. Before launch:

1. Fill in the operator's legal name, registration number and address (placeholders in `src/content/legal.ts`).
2. Have a lawyer in Mongolia review them against the Law on Personal Data Protection (in force since 1 May 2022) and consumer law.
3. Remove the draft notice only after that review.
