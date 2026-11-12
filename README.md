# Dr. Nikolay Stanev — personal website

A multipage Next.js website: 21 pages × 4 languages (`bg`, `ru`, `en`, `fr`), independent URLs, server-rendered HTML, responsive layouts, themes, SEO and consent management. Bulgarian is the primary language. A URL without a language prefix returns a temporary 307 redirect to the remembered language when preferences permission is valid; otherwise it redirects to Bulgarian. The response uses `Cache-Control: private, no-store` and `Vary: Cookie`. Unknown routes return HTTP 404.

The Next.js project is prepared for local review. The previously published Sites preview is maintained separately; further changes are published after user approval. DNS, Search Console, live GA4 and automatic server-side delivery of enquiries are not configured. A visitor can prepare and copy a message or open it in their email application, review the recipient and send it themselves. Development completion does not constitute approval of medical content, translations, photo rights or readiness for an official launch.

## Local development

For a clean installation, use Node **24.22.2** from `.nvmrc` and **pnpm 11.9.0** from `packageManager`. The supported Node range in `package.json` is `>=24.22.1 <25`; the recommended version is 24.22.2. Dependency versions are pinned without ranges, with a single `pnpm-lock.yaml`.

Run these commands from the repository root.

```sh
nvm install
nvm use
corepack enable
corepack install --global pnpm@11.9.0
pnpm install --frozen-lockfile
cp .env.example .env.local
NEXT_DIST_DIR=.next-dev pnpm dev --port 3000
```

Once the local development server starts, open [http://localhost:3000](http://localhost:3000). Language versions are available at `/bg`, `/en`, `/ru` and `/fr`.

`.env.local` is not committed. `pnpm-workspace.yaml` lists permitted dependency build scripts; do not replace this allowlist with unconditional permission to run every script.

Development uses `.next-dev` to avoid interfering with production checks. Run production QA separately:

```sh
pnpm build
pnpm start --port 3001
```

[http://localhost:3001/en](http://localhost:3001/en) serves the production build from `.next`. External services remain disabled.

## Stack and structure

Core pinned versions: Next.js **16.4.6**, React / React DOM **19.3.1**, TypeScript **6.0.3**, Tailwind CSS **4.3.5**, next-intl **4.15.0**, next-themes **0.4.6**, CookieConsent **3.3.0**, Zod **4.6.7** and libphonenumber-js **1.13.16**. See `package.json` and the lockfile for the complete dependency and tooling versions.

Checks use ESLint **9.39.5**, Vitest **4.1.12**, Playwright **1.65.0**, axe-core/Playwright **4.14.0**, Lighthouse **13.6.0** and Prettier **3.10.1**. `pnpm format` formats the code. ESLint remains on version 9 for compatibility with the Next.js configuration.

Content is rendered on the server through the App Router. Next.js uses SSR and static generation where the route permits. All 84 URLs have their own headings and content; a shared template does not turn sections into anchors on a single page. Client components handle menus, FAQ, forms, themes, address copying and cookie settings.

| File / directory | Purpose |
| --- | --- |
| `src/content/routes.ts` | Central registry of 21 routes, their IDs and indexing rules. |
| `src/content/pages/{bg,ru,en,fr}.json` | Structured pages, FAQ, related IDs and review status. |
| `src/messages/{bg,ru,en,fr}.json` | Main interface dictionaries. |
| `src/content/doctor.ts`, `clinic.ts`, `sources.ts`, `credentials.ts` | Shared facts, contacts and supporting sources. |
| `src/content/placeholders.ts` | Unknown values, blocking fields and image manifest. |
| `src/components/sections.tsx` | Editorial sections and page templates. |
| `src/components/appointment`, `src/lib/appointment` | Browser-local message composer, modal, field validation, mailto and copying. |
| `src/components/forms`, `src/lib/inquiries` | Separate legacy disabled/mock API contract; the current composer does not call it. |
| `src/components/consent`, `src/lib/consent`, `src/lib/analytics` | CMP, themes, storage registry, consent-decision log and analytics gate. |
| `src/lib/metadata.ts`, `jsonld.ts`, `content-check.ts` | Metadata, structured data and content preflight. |
| `src/styles/tokens.css`, `src/app/globals.css`, `src/styles/motion.css` | Semantic tokens and layouts. |
| `src/proxy.ts`, `src/i18n` | URL normalization, next-intl without browser language detection, and the site's consent-controlled language cookie. |
| `tests`, `scripts` | Unit, SEO, browser and Lighthouse checks. |

Form and CMP dictionaries live alongside their respective components. These are complete four-language translations, not English fallbacks.

## Checks

Install the Playwright browsers first:

```sh
pnpm exec playwright install
```

| Command | What it checks or runs |
| --- | --- |
| `pnpm dev --port 3000` | Development server; set `NEXT_DIST_DIR=.next-dev` when running alongside production checks. |
| `pnpm build` | Content preflight and production build. |
| `pnpm start --port 3001` | The completed production build. |
| `pnpm lint` | ESLint. |
| `pnpm typecheck` | Next.js route types and strict TypeScript. |
| `pnpm test` | Vitest contracts, validation, consent and SEO logic. |
| `pnpm test:seo` | Preview/public fixtures, metadata, alternates, sitemap and JSON-LD. |
| `pnpm check:content` | All 84 pages, translation consistency, metadata, related IDs and publication mode. |
| `pnpm test:e2e` | Production site on port 3001 in Chromium, Firefox and WebKit. Run `pnpm build` first. |
| `pnpm test:e2e:consent` | Separate production mock build in `.next-mock-prod` and server on port 3002, followed by cookie/storage/network scenarios. |
| `pnpm test:visual` | Template screenshots, themes, four languages and the Chromium viewport matrix. |
| `pnpm test:lighthouse` | Three mobile runs each for home, service and contact pages against a production server started separately on port 3001. |

Browser tests write results to `test-results` / `playwright-report`, visual evidence to `docs/qa/screenshots`, and Lighthouse output to `docs/qa/lighthouse`. Large generated reports are excluded from Git. Final measurements and limitations are recorded in `docs/qa-report.md`. Local Lighthouse results are not field Core Web Vitals. Preview `noindex` is intentional and is not removed to improve the SEO score. Automated tests do not replace manual screen-reader and editorial review.

## Modes and data

Safe defaults:

```dotenv
SITE_URL=http://localhost:3000
INDEXING_ENABLED=false
CONTENT_MODE=preview
INQUIRY_TRANSPORT=disabled
NEXT_PUBLIC_ANALYTICS_MODE=disabled
NEXT_PUBLIC_GA_MEASUREMENT_ID=
NEXT_PUBLIC_CONSENT_REVISION=1
```

In the ordinary appointment flow, the button opens a browser-local message composer; the standalone `/[locale]/appointment` page remains available. Under the technical `INQUIRY_TRANSPORT=mock` profile, the standalone page deliberately retains the legacy demonstration form for regression checks; the modal composer remains local. The name, contact details, language, purpose and optional reason of up to 500 characters are validated and used in page memory. The website does not send these fields to its API or analytics, cookies or localStorage. The visitor reviews the template, copies it, opens it through `mailto:` in their email application, or calls. Only the visitor verifies the recipient and sends the email; the website does not confirm delivery or an appointment. Closing the dialog clears its fields but does not remove clipboard copies or drafts in another application. Do not include a detailed medical history, documents or a child's personal data.

`INQUIRY_TRANSPORT` controls the separate retained `POST /api/inquiries` contract, which the current composer does not call. `disabled` returns 503. `mock` validates a technical request and returns `mode: "mock", accepted: false` without storage or delivery. `provider` defines only an interface for future integration. The mock API is used solely by the legacy demonstration form on the standalone page when the mock profile is explicitly enabled. The browser-local modal composer never calls it.

`NEXT_PUBLIC_ANALYTICS_MODE=disabled` hides the analytics category and automatic banner. Cookie settings remain available in the footer. The theme menu remembers an explicit choice after an explanation shown before selection; a separate Remember button is no longer needed. `mock` enables the full CMP flow and produces only local test events without Google requests. `ga4` is a future mode: it is blocked in local/preview, and the CSP does not permit external Google endpoints. No live measurement ID, account or Google tag is connected.

To check mock analytics and the legacy mock API on a separate port while the browser-local composer continues to keep its fields off that API:

```sh
NEXT_DIST_DIR=.next-mock-prod INQUIRY_TRANSPORT=mock NEXT_PUBLIC_ANALYTICS_MODE=mock pnpm build
NEXT_DIST_DIR=.next-mock-prod INQUIRY_TRANSPORT=mock NEXT_PUBLIC_ANALYTICS_MODE=mock pnpm start --port 3002
```

Do not run a manual server on port 3002 at the same time as the consent suite. `NEXT_PUBLIC_*` variables are fixed in the client build: changing them requires a rebuild, or a server restart during development.

Without a valid saved choice, the default is the **system theme**, following the user's latest instruction. System follows the operating system; both light and dark palettes remain warm. The menu explains before selection that an explicit Light / Dark / System choice will be remembered. Choosing a mode permits only the preferences category through the CMP, without a separate dialog or Remember button and without analytics permission. Merely visiting writes neither a consent-decision cookie nor `stanev_theme`. After the decision is recorded and acknowledged by the server, the `stanev_theme` JSON record receives an `expiresAt` value up to 180 days ahead. The necessary `stanev_consent` cookie stores the decision, including rejection, for up to 180 days; the theme value is stored in localStorage rather than a cookie. If acknowledgement or storage fails, the choice is not retained persistently. Withdrawing preferences in cookie settings removes the theme and restores System. Expiry, corruption or a revision change disables optional categories and requires a new choice where enabled features need one. The language in an explicitly opened URL takes precedence. Following the user's latest instruction, choosing a language after the menu explanation also permits preferences and, after acknowledgement, stores `stanev_locale` with `bg`, `ru`, `en` or `fr` for up to 180 days. This cookie is host-only, with `Path=/`, `SameSite=Lax` and `Secure` over HTTPS. Opening `/` or another unprefixed address uses the remembered language; without valid permission it uses Bulgarian. Merely visiting does not create a language cookie. Changing language preserves the selected theme and does not permit analytics. Withdrawal, expiry or invalid permission removes the language cookie. The communication language inside the message draft is a separate field and is not retained as the website language.

Analytics is allowed only on home, `/about`, the `/services` catalogue, `/contact` and `/education`. Detailed services, children, forms and the course are not measured. Crossing that boundary loads a full document after closing the analytics gate. There is no pre-consent event queue; URL/query/hash values and form data never enter events. `POST /api/consent` acknowledges only a mock decision; the log has no durable storage or GET interface. A CMP, storage or new-permission acknowledgement failure keeps analytics disabled. Withdrawal operates independently of logging. See `docs/security.md`.

## Content and future changes

Edit contacts in `doctor.ts` / `clinic.ts`, not individual components. Keep each fact's `status`, `sourceIds`, actual `checkedAt` and separate `approvedForPublic`. Unknown values remain `null`. Add new evidence to `sources.ts`. A 2022 scientific correspondence address alone does not establish an appointment contact. An independent 2023 clinical list (S14) contains the same email next to the doctor's full name; it is used only as a candidate recipient for a local draft, with a visible caution. Its current purpose still requires owner confirmation, and `approvedForPublic` remains false. It is not a privacy contact. After changing a fact, also check all four editorial versions, address captions and JSON-LD so that an explanatory paragraph does not retain the old value.

For a new page or service change, add/update the ID in `routes.ts`, four page objects with the same contract, four dictionaries and contextual `relatedIds` / FAQ. Check breadcrumbs, template, metadata, sitemap, OG and the test registry. A new course needs substantive original material and translations, an updated `CourseSummary`, a `courseId` whitelist entry in `src/lib/inquiries/schema.ts`, and the appropriate ID passed by the form. There is no CMS, payment or automatic scheduling. Do not infer services from another clinic. Finish changes with `check:content`, `typecheck`, `lint` and appropriate tests.

English was the editorial source language. Complete BG/RU/FR translations were prepared in a separate GPT-6 Luna pass and reviewed further by an agent. This is not human editing or medical approval. `medicalReviewStatus: pending`, `reviewedBy: null` and `reviewedAt: null` remain until the doctor actually reviews the content. See `docs/translation-review.md` and `docs/glossary.md`.

The local preview uses a genuine portrait from an official profile at the user's explicit request. Its source and credit, Daniela Bogdanova / Daniela Bogdanova Photography, are retained in the media manifest. Public availability does not establish a republication licence: `PHOTO_RIGHTS` and permissions remain unresolved, with `approvedForPublic: false`. The second portrait is linked from the official Dentiko profile; its photographer is unidentified. Missing work-process/clinic photos are not replaced with invented people. Technical placeholder labels have been removed from visitor-facing design while the gap register remains.

## Indexing and future publication

Preview returns `noindex, nofollow` in metadata and `X-Robots-Tag`. `robots.txt` allows crawlers to read this directive. The preview sitemap is empty and contains no localhost URLs. This is neither access control nor a way to store confidential information.

Indexable mode requires `CONTENT_MODE=public`, `INDEXING_ENABLED=true`, a correct HTTPS origin in `SITE_URL`, and a successful strict preflight: completed pages, medical and translation approval, approved facts, legal fields and image rights. These checks intentionally block public-launch readiness until satisfied. Utility and appointment pages remain `noindex, follow`; unapproved translations are excluded from hreflang and sitemap. Canonical URLs match the current language and omit `intent` or advertising parameters. `x-default` points to the Bulgarian equivalent of the same page. SEO tests use a reserved test origin without publication.

Owner decisions are listed in `docs/content-gaps.md`. Rationale and visual changes are recorded in `docs/decisions.md` and `DESIGN.md`. Starting the local version requires no Search Console, GA, external-profile or hosting changes.

## Message composer and local map — later user changes

The message composer (`src/components/appointment`) replaces the previous visitor-facing disabled/mock form flow. An ordinary click opens a modal with Escape and focus return; the appointment URL remains a working fallback. The mailto link contains entered fields only for an explicit transfer to the selected email application. These fields are not added to the website's HTTP URLs or sent to its server or analytics. Copying is a separate explicit action. Once opened in another application, drafts and sent messages are subject to that application's processing and the recipient's rules.

A published clinical email, `nikolay_stanev@abv.bg`, was found for the local preview: source S14 is the 2023 prevention programme's dentist list, page 2, row 19. This independently establishes publication in a clinical context alongside the scientific correspondence source S05. Current appointment use and public presentation still need approval. The email is not used to infer the legal operator or privacy contact.

Following the user's later clarification, the visitor's email is optional in the composer. An empty field is omitted from the template; the email application determines the sender address. A nonempty email is validated, and a valid telephone number is required for a callback. Heavy Zod/phone validation loads only when preparing a message or submitting the legacy mock form, not during ordinary page loading. Loading and failure states do not send any data.

The clinic map consists of local SVGs with OpenStreetMap geometry and visible ODbL attribution. Address point 43.2202458, 27.8882252 and the building/address identifier come from the map published on Dentiko's official contact page; they do not establish an entrance location or a doctor's business listing. The browser loads no external tiles, SDK or iframe and does not request geolocation. The directions button opens Google Maps with a destination and no origin; the application or visitor chooses the starting point. See `docs/map-implementation.md` and the map provenance files for details and licensing.

## Client preview

[Open the published Sites preview](https://dr-nikolay-stanev-preview.emilevi4.chatgpt.site/en). It is accessible by link without a custom domain, with indexing disabled. The main project remains Next.js. Adapter details and checks: [docs/preview-deployment.md](docs/preview-deployment.md). Final results: [docs/qa-report.md](docs/qa-report.md).
