<div align="center">

<img src="docs/assets/readme-hero.svg" alt="শিঘুষ · Shighush — দুর্নীতি ও অনিয়মের বিরুদ্ধে নাগরিকের কণ্ঠ" width="100%" />

# শিঘুষ · Shighush — Frontend

**দুর্নীতি ও অনিয়মের বিরুদ্ধে নাগরিকের কণ্ঠ।**
*A citizen voice against corruption and irregularity.*

শিবচরকেন্দ্রিক দুর্নীতি/অনিয়ম রিপোর্টিং ও নাগরিক জবাবদিহিতা প্ল্যাটফর্মের
frontend। নাগরিক নাম বা অ্যাকাউন্ট ছাড়াই অভিযোগ জানাতে পারেন, প্রমাণ সংযুক্ত
করতে পারেন, এবং Case ID + Secret Token দিয়ে নিজের কেসের অগ্রগতি দেখতে
পারেন। মডারেশন শেষে প্রকাশিত রিপোর্ট, প্রতিষ্ঠান-রেকর্ড, ব্যক্তি-রেকর্ড,
এলাকাভিত্তিক মানচিত্র ও পরিসংখ্যান জনসাধারণের জন্য উন্মুক্ত।

[![Next.js 16](https://img.shields.io/badge/Next.js-16-10221e?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React 19](https://img.shields.io/badge/React-19-e95132?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-10221e?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-10221e?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-primitives-a9d86e?style=flat-square&logoColor=10221e)](https://ui.shadcn.com)
[![Vitest](https://img.shields.io/badge/tests-153_passing-1e6b3a?style=flat-square&logo=vitest&logoColor=white)](#testing--verification)
[![License](https://img.shields.io/badge/license-not_yet_declared-ece3ce?style=flat-square&logoColor=10221e)](#license)

[Backend repo](https://github.com/rakib-hossain32/shighush_backend) ·
[Design system](docs/DESIGN_SYSTEM.md) ·
[Quick start](#quick-start) ·
[Pages & routes](#pages--routes) ·
[Deployment](#deployment-vercel)

</div>

> **সততার নীতি (honesty policy):** এই frontend কখনো অনুমানভিত্তিক সংখ্যা
> দেখায় না। Backend পাওয়া না গেলে পরিসংখ্যান/home-এ স্পষ্ট Bengali error
> state দেখা যায়, ভুয়া সংখ্যা নয়। Encryption/EXIF/no-log জাতীয় যাচাইহীন
> দাবিও UI-তে লেখা হয় না।

---

## কেন শিঘুষ · Why Shighush

| নাগরিকের জন্য | জনসাধারণের জন্য | মডারেশন টিমের জন্য |
|---|---|---|
| অ্যাকাউন্ট ছাড়াই রিপোর্ট জমা | প্রকাশিত রিপোর্টের উন্মুক্ত তালিকা ও বিস্তারিত | Assignment-scoped moderation queue |
| প্রমাণ (ছবি/ডকুমেন্ট/অডিও/ভিডিও) সংযুক্তি | প্রতিষ্ঠান ও ব্যক্তি-রেকর্ড (registry) | Appeal, flag ও audit-log ব্যবস্থাপনা |
| Case ID + Secret Token দিয়ে কেস ট্র্যাকিং | এলাকাভিত্তিক মানচিত্র (`/map`) | PII redaction ও institution right-to-reply |
| আপিল ও সংশোধনের আবেদন | সার্ভার-সাইড পরিসংখ্যান (`/statistics`) | Role/capability-ভিত্তিক admin dashboard |

### মূল বৈশিষ্ট্য · Feature highlights

| Feature | বিবরণ |
|---|---|
| **Anonymous reporting** | `/report/new` wizard — ক্যাটাগরি, প্রতিষ্ঠান search, প্রমাণ upload, সত্যতা ও নীতিমালা acknowledgement |
| **Case tracking** | `/track` — Case ID + Secret Token; token কখনো URL-এ যায় না (`httpOnly` cookie → `X-Report-Token` header) |
| **Public reports** | `/reports` ও `/reports/[slug]` — শুধু মডারেশন-প্রকাশিত রিপোর্ট, fail-closed adapter দিয়ে |
| **Institutions** | `/institutions` ও `/institutions/[slug]` — registry, live published count, right-to-reply |
| **People** | `/people` ও `/people/[slug]` — প্রকাশিত ব্যক্তি-রেকর্ড, search + pagination |
| **Map** | `/map` — `GET /statistics/areas` server-side per-area aggregate; capped list থেকে client-side গণনা নয় |
| **Statistics** | `/statistics` — published aggregate, period filter (`today｜7d｜30d｜year`) |
| **Appeal & safety** | `/appeal`, `/safety`, `/methodology` — আপিল/সংশোধন, নিরাপত্তা নীতি, পদ্ধতি |
| **Admin dashboard** | `/admin` — overview, reports, appeals, flags, institutions, people, users, audit logs |
| **Bengali-first UI** | Hind Siliguri + Manrope + IBM Plex Mono; Bengali সংখ্যা/তারিখ formatting |

---

## Architecture

```mermaid
flowchart LR
    Citizen["নাগরিক / Citizen<br/>(browser)"]
    Staff["মডারেশন টিম<br/>(Admin / Moderator)"]

    subgraph FE["Shighush Frontend — Next.js 16 (this repo)"]
        Public["Public pages<br/>reports · map · statistics<br/>institutions · people"]
        Wizard["Report wizard +<br/>case tracking"]
        Admin["Admin dashboard<br/>(session-gated)"]
        Services["services/* — server-only<br/>API layer + fail-closed adapters"]
        Public --> Services
        Wizard --> Services
        Admin --> Services
    end

    subgraph BE["Shighush Backend — Express + MongoDB"]
        API["REST API<br/>/api/v1"]
        DB[("MongoDB")]
        Store["Evidence storage<br/>Cloudinary / local disk"]
        API --> DB
        API --> Store
    end

    Citizen --> Public
    Citizen --> Wizard
    Staff --> Admin
    Services -->|"server-side only<br/>JWT cookie / X-Report-Token"| API
```

**মূল নীতি:** সব backend traffic server-side। Server Components ও Server
Actions `services/*` ডাকে; browser কখনো Express API-তে সরাসরি যায় না — তাই
CORS surface নেই, client JS-এ কোনো token-ও নেই।

### Project structure

```text
app/
  layout.tsx              root: fonts, metadata, toaster
  (public)/               header+footer layout; home, reports, institutions,
                          people, report/new, track, appeal, map,
                          statistics, methodology, safety
  (auth)/admin/login      staff login
  (dashboard)/admin/      moderation dashboard (session-gated layout)
  sitemap.ts robots.ts opengraph-image.tsx
proxy.ts                  optimistic /admin redirect (DAL is the boundary)
components/
  sections/               public page sections (home, report-form, reports,
                          institutions, statistics, track, appeal, map…)
  admin/                  dashboard shell, overview, queue, appeals
  ui/                     shadcn/Base UI primitives + status badge
  pagination.tsx          shared link-based Pagination (no client JS)
services/                 canonical API layer (server-only)
  _shared/                api client, typed errors, envelope parsing, types
  reports/ institutions/ people/ statistics/ evidence/ admin/ appeals/ flags/ auth/
lib/
  auth/                   session cookie, JWT verify, DAL, capability matrix
  api/adapters.ts         allowlist, fail-closed response adapters
  domain/                 enums (single source), schemas, PII detection, geo
  evidence/ track/        shared evidence-file rules, tracking-token cookie
  seo.ts format.ts        metadata builder, Bengali number/date formatting
docs/
  DESIGN_SYSTEM.md        standing UI rules — read before touching UI
  assets/readme-hero.svg  this README's banner (code-drawn)
```

---

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Server Components + Server Actions, `proxy.ts`) |
| UI runtime | React 19, TypeScript (strict) |
| Styling | Tailwind CSS 4 — token-based, no raw CSS for controls |
| Components | shadcn/ui primitives (`components/ui/`, Base UI + Radix Slot/Label) |
| Forms & validation | react-hook-form + zod |
| Icons & feedback | lucide-react, sonner |
| Fonts | Hind Siliguri (Bengali), Manrope (Latin), IBM Plex Mono |
| Tests | Vitest (153 unit tests) |
| Package manager | pnpm |

Design identity: neo-brutalist **"civic dossier"** — paper `#f7f3e9`,
ink `#10221e`, vermillion `#e95132`, lime `#a9d86e`, sand `#ece3ce`
(tokens in `app/globals.css`).

---

## Quick start

**Prerequisites:** Node.js 20+, **pnpm** (`corepack enable` or
`npm i -g pnpm`), and the
[Shighush backend](https://github.com/rakib-hossain32/shighush_backend)
running and reachable (Express + MongoDB).

```bash
pnpm install
cp .env.example .env.local   # then fill in the values below
pnpm dev                     # http://localhost:3000
```

### Environment variables

Names only — real values live in `.env.local` / the hosting platform,
never in git. See `.env.example` for commented placeholders.

| Variable | Required | Notes |
|---|---|---|
| `API_BASE_URL` | yes | Backend base URL **including `/api/v1`**, e.g. `http://localhost:4000/api/v1` |
| `NEXT_PUBLIC_SITE_URL` | yes (production) | Canonical/OG/sitemap origin; defaults to `http://localhost:3000` |
| `JWT_SECRET` | yes | Staff JWT verification secret; **identical** to the backend's, 32+ characters (`openssl rand -hex 32`) |
| `NEXT_PUBLIC_API_URL` | no | Legacy fallback for `API_BASE_URL`; prefer `API_BASE_URL` |
| `TRUSTED_PROXY_SECRET` | recommended | Server-only shared secret (identical on backend) so rate limiting is per visitor, not per frontend server. Never expose to the browser |

### Scripts

```bash
pnpm dev        # development server
pnpm build      # production build (succeeds even if the backend is down)
pnpm start      # serve the production build
pnpm lint       # eslint
pnpm test       # vitest unit tests
pnpm typecheck  # tsc --noEmit (run after a build/dev once so
                # Next's generated LayoutProps types exist)
```

---

## Pages & routes

### Public — জনসাধারণ

| Route | Page |
|---|---|
| `/` | Home — hero, live published statistics, latest reports |
| `/reports` · `/reports/[slug]` | প্রকাশিত রিপোর্টের তালিকা ও বিস্তারিত |
| `/report/new` | নতুন রিপোর্ট wizard (anonymous) |
| `/track` · `/track/[caseId]` | Case ID + Secret Token দিয়ে অগ্রগতি |
| `/institutions` · `/institutions/[slug]` | প্রতিষ্ঠান registry ও প্রোফাইল |
| `/people` · `/people/[slug]` | ব্যক্তি-রেকর্ডের তালিকা ও প্রোফাইল |
| `/map` | এলাকাভিত্তিক মানচিত্র (server-side area aggregates) |
| `/statistics` | পরিসংখ্যান (published aggregates, period filters) |
| `/appeal` | আপিল ও সংশোধন |
| `/methodology` · `/safety` | পদ্ধতি ও নিরাপত্তা নীতি |

### Admin — মডারেশন (session-gated)

| Route | Page |
|---|---|
| `/admin/login` | Staff login |
| `/admin` | Dashboard overview |
| `/admin/reports` · `/admin/reports/[id]` | Moderation queue ও রিপোর্ট বিস্তারিত |
| `/admin/appeals` · `/admin/flags` | Appeal ও flag handling |
| `/admin/institutions` · `/admin/people` | Registry management + candidates |
| `/admin/users` | Staff users (Admin) |
| `/admin/audit-logs` | Audit trail (Admin) |

---

## Design system — standing rules

পূর্ণ রেফারেন্স, token ও checklist: [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md)।
সারসংক্ষেপ — এগুলো প্রকল্পের মালিকের স্থায়ী নিয়ম:

1. **shadcn/ui সবসময়।** Button, Input, Select, Textarea, Checkbox,
   RadioGroup, Switch, Tabs, Accordion, Dialog, AlertDialog, Badge, Card,
   Table, Progress — সব common control আসবে `components/ui/` থেকে। Raw
   HTML ট্যাগ (`<button>`, `<input>`, `<select>`…) দিয়ে পেজে হাতে বানানো
   যাবে না। Primitive না থাকলে আগে `components/ui/`-তে যোগ করুন, তারপর
   সর্বত্র সেটাই ব্যবহার করুন।
2. **একটাই consistent স্টাইল, পুরো সাইটে।** সব কন্ট্রোলের ভিত্তি এক:
   `rounded-none`, `border-2 border-foreground`, focus-এ ring নয় —
   `focus-visible:outline-2 outline-offset-2 outline-ring`, invalid-এ
   `aria-invalid:border-destructive`, default উচ্চতা `h-11`।
   Input / SelectTrigger / Textarea-র border, outline ও shadow-আচরণ
   হুবহু এক। পেজ-স্তরে `className` override দিয়ে border/shadow/focus
   বদলাবেন না — layout class (`w-full`, `mt-4`) ঠিক আছে।
3. **Tailwind CSS only।** বাটন/কন্ট্রোলের স্টাইল raw CSS দিয়ে নয়;
   `app/globals.css`-এ শুধু design token, base layer, keyframe ও
   documented hero ব্যতিক্রম। রং হার্ডকোড না করে token class
   (`bg-primary`, `border-foreground`, `shadow-hard-sm` = `2px 2px 0`,
   `shadow-hard` = `4px 4px 0`, `shadow-hard-lg` = `6px 6px 0`) ব্যবহার
   করুন, যাতে dark mode নিজে থেকেই কাজ করে।
4. **কোনো duplicated style definition নয়।** একটাই shared
   component/variant, সর্বত্র reuse। Button variant: `default` (primary),
   `outline`, `secondary`, `ghost`, `destructive`, `link`; size: `xs`
   (`h-8`), `sm` (`h-9`), `default` (`h-11` = Input), `lg` (`h-12`)।
   লিংক-বাটনে `<Button asChild><Link … /></Button>` — class কপি নয়।
5. **সততার নীতি ডিজাইনেও প্রযোজ্য।** অনুমানভিত্তিক সংখ্যা বা ভুয়া "live"
   পরিসংখ্যান UI-তে নয়; backend না পেলে স্পষ্ট Bengali error/empty state।

একমাত্র সচেতন ব্যতিক্রম: home hero-র বড় editorial CTA/search
(`docs/DESIGN_SYSTEM.md` §6) — শুধু hero-র ভেতরে, অন্য পেজে নয়।

---

## Security boundaries

- **Staff auth:** login → JWT in an `httpOnly` cookie → `proxy.ts`
  optimistic redirect → admin layout `requireSession()` → per-page
  capability guard → per-action capability assert. Role → capability
  matrix: `lib/auth/permissions.ts` (fail-closed for unknown `/admin/*`).
- **Reporter tracking:** secret token in an `httpOnly`, `SameSite=strict`
  cookie scoped to `/track`, sent to the backend only as the
  `X-Report-Token` header. It never appears in a URL.
- **Evidence upload:** chosen in the wizard, uploaded after report
  creation — one multipart request per file through a Server Action
  (type/size re-validated server-side, 10 MB cap, per-file
  progress/error/retry).
- **Fail-closed public data:** adapters allowlist fields; unknown report
  status is never defaulted to `published`; only `redacted_public`
  evidence and explicitly approved person names reach public pages.
- **Honest errors:** only short Bengali 4xx validation messages reach
  users; everything else becomes a Bengali message with a clear next
  step. Raw exceptions/stacks are logged server-side only.

### Backend contract (summary)

Base URL includes `/api/v1`. Lists:
`{ success:true, data:[...], meta:{ page, limit, total, totalPages } }`.
Errors: `{ success:false, message (Bengali), error:{ code, message, details? }, requestId }`; `429` may carry
`Retry-After`. Canonical enums live in `lib/domain/enums.ts` (appeal/flag
reason + status, date precision); legacy backend spellings are normalised
by adapters. Map counts come from `GET /statistics/areas`; public people
from `GET /people` (published-only, no public `visibility` filter).

---

## Testing & verification

```bash
pnpm test       # Vitest — 153 unit tests (adapters, auth, domain, services)
pnpm typecheck  # tsc --noEmit
pnpm lint       # eslint
pnpm build      # production build
```

A CI workflow exists at `.github/workflows/ci.yml` (typecheck, lint,
test, build). Confirm it is enabled on GitHub before relying on it — if
the pushing integration lacks workflows permission, the file must be
added once via the GitHub web UI.

---

## Deployment (Vercel)

Deploy order matters: **backend first, then frontend.**

1. Deploy the [backend](https://github.com/rakib-hossain32/shighush_backend)
   and confirm `GET /api/v1/health/ready` returns 200.
2. In this project's Vercel environment, set `API_BASE_URL`
   (backend URL **with `/api/v1`**), `NEXT_PUBLIC_SITE_URL`
   (the public site origin), `JWT_SECRET` (identical to the backend),
   and `TRUSTED_PROXY_SECRET` (identical on both sides).
3. Deploy the frontend, then verify the live site: home statistics load
   from the real backend, `/map` and `/statistics` show honest data or
   honest error states, and staff login reaches `/admin`.

The production build succeeds without a reachable backend; pages then
render honest error/empty states until the API is up. Evidence Server
Actions accept up to 12 MB bodies (`next.config.ts`) to fit one 10 MB
file plus multipart overhead.

---

## Roadmap & known limitations

Honest list — যা এখনো হয়নি, তা লুকানো হয়নি:

- **Evidence storage:** production uploads need `CLOUDINARY_URL` set on
  the **backend**; until then evidence cannot persist on serverless
  hosting (see backend README).
- **CI workflow:** `.github/workflows/ci.yml` may need one manual add
  via the GitHub web UI if the pushing integration lacks workflows
  permission.
- **Decision emails** depend on backend email configuration
  (Resend/SMTP); the admin appeal decision surfaces the real
  notification outcome (`sent`/`failed`/`not_configured`) in its toast.
- **EXIF/metadata is not stripped automatically**; the UI tells
  reporters to cover identifying details before uploading.
- **No comments feature** (neither UI nor API); nothing dead is rendered
  for it.
- **No anonymous inbox:** moderator↔reporter messaging is not
  implemented (track returns `messages: []`); a `needs_info` report
  cannot receive a reporter reply yet. UI copy must not promise it.
- **No redacted evidence copy / EXIF stripping / virus scan:**
  `redacted_public` publishes the moderator-approved **original** file;
  the admin publish action requires an explicit face/signature/EXIF
  attestation. `virusScan` in types is vocabulary only.
- **Raw narrative retention:** the original submission is kept
  staff-only after publication (`rawNarrative`); there is no retention
  period or reporter deletion path yet. Copy says "বাদ দেওয়া হয়",
  never "স্থায়ীভাবে মুছে দেওয়া হয়".
- **Appeals:** published reports only, one active appeal per report,
  no public appeal-status lookup; institution replies are
  staff-transcribed after verification, not self-service.
- **No admin settings surface:** the `settings:write` capability has
  no page/endpoint yet.
- **Missing source document:** code comments cite
  `WEBSITE_DOCUMENTATION_BN.md` and `seed-data/*.json`, which are not
  in either repo; treat those § references as dangling until the
  files are committed.

---

## Contributing

1. Read [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) before touching
   any UI — shadcn primitives only, Tailwind only, one consistent style,
   no duplicated style definitions.
2. User-facing strings in Bengali; raw technical errors never reach users.
3. Never invent numbers or claims in the UI — honest empty/error states.
4. Run `pnpm test`, `pnpm typecheck`, `pnpm lint` and `pnpm build`
   before pushing.

## License

No license has been declared for this repository yet (`package.json` is
marked `private`). All rights reserved until the owner adds one.

---

<div align="center">

**শিঘুষ · Shighush** — নাগরিকের কণ্ঠ, জবাবদিহিতার পথ।
*Built for civic transparency in Bangladesh.*

</div>
