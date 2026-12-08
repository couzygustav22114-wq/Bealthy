# BEALTHY

Сэтгэл судлал, мэдрэл судлал, хувь хүний хөгжил, эрүүл мэндийг нэг дор нэгтгэсэн хоёр хэлтэй (MN/EN) платформ.
A bilingual (Mongolian/English) platform for psychology, neuroscience, personal growth and wellbeing.

> **Анхаар / Note.** Энэ сайт мэргэжлийн эмнэлгийн тусламжийг орлохгүй. Онлайн тестүүд оношилгоо биш.
> Яаралтай үед **103** (түргэн тусламж) эсвэл **108** (хүүхдийн тусламжийн утас) руу залгана уу.
> This site does not replace professional care. Online questionnaires are not diagnoses.

**Демо / Live demo:** https://couzygustav22114-wq.github.io/bealthy/ (GitHub Pages, демо горим / demo mode)

---

## Хурдан эхлэх (Quick start)

Шаардлага: **Node.js 20.9+** (22 LTS зөвлөмжтэй), npm.

```bash
npm install
npm run dev          # http://localhost:3000  →  /mn руу шилжинэ
```

Ямар ч тохиргоогүйгээр **демо горимд** ажиллана: нэвтрэлт, тестийн үр дүн, сэтгэл санааны тэмдэглэл, захиалга гэх мэт бүх өгөгдөл зөвхөн таны хөтөч (localStorage) дотор хадгалагдана. Демо горимд дурын и-мэйл/нууц үгээр нэвтэрч, "Демо үүрэг" сонголтоор хэрэглэгч / мэргэжилтэн / админ эрхийг туршиж болно.

With no configuration the site runs in **demo mode**: sign-in and all personal data stay in the browser (localStorage). In demo mode any email/password works, and the "demo role" picker lets you try the user, specialist and admin views.

### Бусад командууд (Other commands)

```bash
npm run build        # production build
npm run start        # serve the production build
npm run lint         # ESLint (React Compiler rules included)
npx tsc --noEmit     # type check
npx next typegen     # regenerate route types (PageProps / LayoutProps)
```

### Тохиргоо (Configuration)

`.env.example` файлыг `.env.local` нэрээр хуулж, байгаа түлхүүрүүдээ бөглөнө. Бүгд заавал биш.
Copy `.env.example` to `.env.local` and fill in what you have. Everything is optional.

| Хувьсагч / Variable | Юу асаах / What it turns on |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Auth нэвтрэлт; холбоо барих болон мэдээллийн хуудасны маягтыг өгөгдлийн санд хадгална |
| `ANTHROPIC_API_KEY` | AI туслахыг Claude загвартай холбоно (`claude-opus-5-5`) |
| `NEXT_PUBLIC_BRAIN_MODEL_URL` | 3D тархины судлаачид өөрийн GLB загварыг ачаална |
| `NEXT_PUBLIC_SITE_URL` | canonical холбоос, sitemap, robots |
| `RESEND_API_KEY` | Нөөцөлсөн. И-мэйл илгээх код хараахан бичигдээгүй |

AI түлхүүрийн оронд өөрийн компьютер дээр `ant auth login` командаар нэвтэрч болно (дэлгэрэнгүйг [docs/INTEGRATIONS.md](docs/INTEGRATIONS.md)).

---

## Юу бэлэн, юу дутуу (What is done, what is not)

**Бэлэн / Done** — бүх хуудас MN/EN, гэрэл/харанхуй горим:

- Нүүр хуудас (3D тархи), сэтгэл судлал, тархи судлал, хувь хүний хөгжил, эрүүл мэндийн контент төвүүд, мэдлэгийн сан
- Мэргэжилтнүүдийн жагсаалт, профайл, 7 алхамтай захиалга, мэргэжилтэн болох өргөдөл
- 9 тест (PHQ-9-ийн 9-р асуултын аюулгүй байдлын анхааруулгатай)
- Үйлчилгээ: сэтгэл санааны хяналт, бясалгал/амьсгал, тархины 5 дасгал, AI туслах, академи (4 курс, 24 хичээл), нийгэмлэг
- 3D тархи судлаач (14 хэсэг)
- Хэрэглэгчийн самбар (11 модуль), админ самбар (13 модуль)
- Бидний тухай, холбоо барих, FAQ, эрх зүйн баримтын ноорог, хайлт, 404
- Supabase схем + RLS (`supabase/migrations/0001_init.sql`), sitemap, robots

**Дутуу / Not done yet** (дэлгэрэнгүй: [docs/INTEGRATIONS.md](docs/INTEGRATIONS.md)):

- Хэрэглэгчийн өгөгдлийг (тест, сэтгэл санаа, захиалга, нийгэмлэг) Supabase руу холбох — хүснэгт ба RLS бэлэн, код нь одоохондоо localStorage ашиглаж байна
- И-мэйл илгээх, төлбөр хүлээн авах — холбогдоогүй, сайт үүнийг шударгаар харуулдаг
- Эрх зүйн баримтууд **ноорог** — хуульчаар хянуулж, операторын нэр, хаягийг бөглөх шаардлагатай
- Мэргэжилтнүүдийн профайл бүгд **демо** — бодит, баталгаажсан мэргэжилтнүүдээр солих

---

## Баримт бичиг (Documentation)

| Файл | Агуулга |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Stack, folder layout, routing and i18n, auth architecture, demo mode |
| [docs/DATABASE.md](docs/DATABASE.md) | Supabase schema, RLS rules, functions, first admin |
| [docs/INTEGRATIONS.md](docs/INTEGRATIONS.md) | Status of every external service and how to finish each one (incl. 3D model) |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Supabase + Vercel step by step, launch checklist |
| [docs/CONTENT_AND_SAFETY.md](docs/CONTENT_AND_SAFETY.md) | Safety rules, crisis lines, assessments licensing, minors, legal drafts |
| [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) | Phases 1–6 and the remaining work |

Stack: Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Framer Motion · Three.js / React Three Fiber · Supabase · Vercel.
