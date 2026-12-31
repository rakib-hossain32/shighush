# শিঘুষ (Shighush) — Frontend

শিবচরকেন্দ্রিক দুর্নীতি/অনিয়ম রিপোর্টিং ও নাগরিক জবাবদিহিতা প্ল্যাটফর্মের
frontend। নাগরিক নাম/অ্যাকাউন্ট ছাড়াই অভিযোগ জানাতে পারেন, প্রমাণ সংযুক্ত
করতে পারেন, এবং Case ID + Secret Token দিয়ে নিজের কেসের অগ্রগতি দেখতে
পারেন। মডারেশন শেষে প্রকাশিত রিপোর্ট, প্রতিষ্ঠান-রেকর্ড, এলাকাভিত্তিক
মানচিত্র ও পরিসংখ্যান জনসাধারণের জন্য উন্মুক্ত।

> **সততার নীতি:** এই frontend কখনো অনুমানভিত্তিক সংখ্যা দেখায় না।
> Backend পাওয়া না গেলে পরিসংখ্যান/home-এ স্পষ্ট Bengali error state
> দেখা যায়, ভুয়া সংখ্যা নয়। Encryption/EXIF/no-log জাতীয় যাচাইহীন
> দাবিও UI-তে লেখা হয় না।

## Stack

- Next.js 16 (App Router, Server Components + Server Actions, `proxy.ts`)
- React 19, TypeScript (strict), Tailwind CSS 4, shadcn/Base UI primitives
- react-hook-form + zod, lucide-react, sonner
- Font: Hind Siliguri (Bengali), Manrope (Latin), IBM Plex Mono
- Design identity: neo-brutalist "civic dossier" — paper `#f7f3e9`,
  ink `#10221e`, vermillion `#e95132`, lime `#a9d86e`, sand `#ece3ce`
  (tokens in `app/globals.css`)

## Prerequisites

- Node.js 20+ and **pnpm** (`corepack enable` or `npm i -g pnpm`)
- The Shighush backend running and reachable (separate repo:
  `shighush_backend`, Express + MongoDB)

## Setup

```bash
pnpm install
cp .env.example .env.local   # then fill in the values below
pnpm dev                     # http://localhost:3000
```

### Environment variables

| Variable | Required | Notes |
|---|---|---|
| `API_BASE_URL` | yes | Backend base URL **including `/api/v1`**, e.g. `http://localhost:4000/api/v1`. A bare origin gets `/api/v1` appended automatically, but write it explicitly. |
| `NEXT_PUBLIC_SITE_URL` | yes (production) | Canonical/OG/sitemap origin, e.g. `https://your-site.example.com`. Defaults to `http://localhost:3000`. |
| `JWT_SECRET` | yes | Staff JWT verification secret. Must be **identical** to the backend's `JWT_SECRET` and at least 16 characters. Generate: `openssl rand -hex 32`. |
| `NEXT_PUBLIC_API_URL` | no | Legacy fallback for `API_BASE_URL` (same `/api/v1` rule). Prefer `API_BASE_URL`. |
| `TRUSTED_PROXY_SECRET` | recommended | Server-only shared secret (identical on the backend). When set, server-side API calls carry `X-Shighush-Proxy-Secret` + `X-Shighush-Client-IP` (visitor IP) so backend rate limiting is per visitor, not per frontend server. Never expose to the browser. |

See `.env.example` for placeholders. Never commit real secrets.

## Scripts

```bash
pnpm dev      # development server
pnpm build    # production build (succeeds even if the backend is down)
pnpm start    # serve the production build
pnpm lint     # eslint
pnpm exec tsc --noEmit   # typecheck (run after a build/dev once so
                         # Next's generated LayoutProps types exist)
```

## Architecture

```
app/
  layout.tsx              root: fonts, metadata, toaster
  (public)/               header+footer layout; home, reports, institutions,
                          people/[slug], report/new, track, appeal, map,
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
services/                 canonical API layer (server-only)
  _shared/                api client, typed errors, envelope parsing, types
  reports/ institutions/ people/ statistics/ evidence/ admin/ appeals/ flags/
lib/
  auth/                   session cookie, JWT verify, DAL, capability matrix
  api/adapters.ts         allowlist, fail-closed response adapters
  domain/                 enums (single source), schemas, PII detection, geo
  evidence/ track/        shared evidence-file rules, tracking-token cookie
  seo.ts format.ts        metadata builder, Bengali number/date formatting
```

### Data flow & security boundaries

- **All backend traffic is server-side.** Server Components and Server
  Actions call `services/*`; the browser never talks to the Express API
  directly, so there is no CORS surface and no token in client JS.
- **Staff auth:** login → JWT in an `httpOnly` cookie → `proxy.ts`
  optimistic redirect → admin layout `requireSession()` → per-page
  capability guard → per-action capability assert. Role → capability
  matrix lives in `lib/auth/permissions.ts` (fail-closed for unknown
  `/admin/*` routes).
- **Reporter tracking:** the secret token is stored in an `httpOnly`,
  `SameSite=strict` cookie scoped to `/track` and sent to the backend
  only as the `X-Report-Token` header. It never appears in a URL.
- **Evidence upload:** files are chosen in the report wizard, listed on
  the review step, and uploaded after the report is created — one
  multipart request per file through a Server Action (type/size
  re-validated server-side, 10 MB cap, per-file progress/error/retry),
  forwarded to the backend with the `X-Report-Token` header.
- **Public data is fail-closed:** adapters allowlist fields, unknown
  report status is never defaulted to `published`, title/summary are
  never sliced from raw narrative, only `redacted_public` evidence and
  explicitly approved person names reach public pages or metadata.
- **Statistics:** public pages use published aggregates only
  (`getPublicStatistics`); the staff all-reports view is a separate
  authenticated call (`getAdminStatistics`, `scope=all`). Period
  filters (`today|7d|30d|year`) are sent to the backend.
- **Errors:** backend errors follow `{ success:false, message, code }`.
  Only short Bengali 4xx validation messages are shown to users;
  everything else becomes a Bengali message with a clear next step
  (`userFacingError` in `services/_shared/api-error.ts`). Raw
  exceptions/stacks are logged server-side only.

### Backend contract (canonical)

- Base URL includes `/api/v1`.
- Lists: `{ success:true, data:[...], meta:{ page, limit, total, totalPages } }`
  (legacy nested shapes are parsed defensively and never crash the UI).
- Errors: `{ success:false, message (Bengali), code }`; `429` may carry
  `Retry-After` (seconds), shown to the user in Bengali.
- Evidence upload accepts staff JWT **or** `X-Report-Token` header.
- Tracking token is accepted via header/body, never required in query.
- Public statistics contain published aggregates only; `scope=all`
  requires staff authentication.
- Rate-limit seam: with `TRUSTED_PROXY_SECRET` set on both sides,
  requests carry `X-Shighush-Proxy-Secret` + `X-Shighush-Client-IP`; the
  backend should only trust `X-Shighush-Client-IP` when the secret matches.
- Candidates/mentions: `GET institutions/candidates` and
  `GET people/candidates` are staff-authenticated aggregates of
  unmatched names (`{ name, area?/designation?, reportCount, caseIds,
  latestAt? }`); `GET institutions/mentions?search=` is the public
  aggregate used by the report form's institution search. A missing
  candidates endpoint degrades its admin section to a Bengali error
  panel — it never crashes the page.
- Canonical enums (frontend values in `lib/domain/enums.ts`):
  appeal reason `incorrect_info|privacy_risk|institution_response|other`,
  appeal status `received|in_review|upheld|rejected`,
  flag reason `privacy_leak|misinformation|threat|harassment|copyright|other`,
  flag status `open|reviewed|actioned|dismissed`,
  date precision `exact|month|year|unknown`.
  Legacy backend spellings in responses are normalised by adapters.
- Appeal create body: `{ caseId, reason, description, contactEmail? }`
  (`contactEmail` must be stored; decision email is only promised in
  the UI as conditional on the backend email service being configured).
- Flag create body: `{ reportId, reportSlug, caseId, reason, detail?,
  contactEmail? }` from the public report page.
- Institution response: `POST reports/{reportId}/institution-responses`
  (staff) with `{ body, institutionId?, institutionSlug?,
  institutionName?, verified }`; responses return inside the public
  report's `responses` array and link to the institution record.
- Report create accepts `institutionId`/`institutionSlug` (registry
  pick from search) plus `institutionName`/`institutionGroup`, and
  acknowledgement flags `truthAcknowledged`/`policyAcknowledged`.
- `GET auth/me` returns the current staff user for the session JWT.

## Deployment notes

- Set `API_BASE_URL`, `NEXT_PUBLIC_SITE_URL` and `JWT_SECRET` in the
  hosting platform's environment (same `JWT_SECRET` as the backend).
- The production build succeeds without a reachable backend; pages then
  render honest error/empty states until the API is up.
- Evidence Server Actions accept up to 12 MB bodies
  (`experimental.serverActions.bodySizeLimit` in `next.config.ts`) to
  fit one 10 MB file plus multipart overhead.

## Known limits (honest list)

- No test runner is wired yet (two domain test files exist under
  `lib/domain/__tests__/`); no CI yet.
- Institution response (right-to-reply) UI is wired to
  `POST reports/{id}/institution-responses`; it needs the backend
  endpoint live. Decision emails depend on backend email configuration
  and are worded conditionally in the UI.
- There is no comments feature (neither UI nor API); nothing dead is
  rendered for it.
- EXIF/metadata is **not** stripped automatically; the UI tells
  reporters to cover identifying details before uploading.
