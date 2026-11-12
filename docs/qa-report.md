# Final verification

12–13 November 2026, Europe/Sofia. Main Next.js production build: `bmTdnSJXW3BLTSQ-iRCB0`. Portable instructions for starting the local development server and opening <http://localhost:3000> are in [README.md](../README.md); language routes are `/bg`, `/en`, `/ru` and `/fr`.

## Implemented scope

20 pages in BG/RU/EN/FR (80 URLs), responsive Modern Editorial design in a warm palette, Light/Dark/System themes, genuine portraits and supplied logo/icons, SVG flags, menus, FAQ, SEO and cookie consent. Theme and language choices are remembered after preferences permission; the initial theme follows the system. Root and unprefixed addresses use the remembered language or BG through a private/no-store 307 with `Vary: Cookie`; explicitly localized URLs remain authoritative.

The appointment action opens a modal composer: name, contact method, language, purpose and an optional short reason → reviewable template → copy/mailto/telephone. Email is optional: an empty value is omitted from the draft, and a nonempty value is validated. The visitor's email application determines the sender. Forms are not sent to the server; fields do not enter analytics, the website's HTTP URLs or persistent storage. Closing clears the dialog but does not remove external drafts or clipboard copies. Validation loads only upon interaction. The legacy disabled/mock API is retained separately for tests.

The map's real streets and Dentiko address point load locally with OSM attribution. Google Maps opens only through a visitor action, using directions without a specified origin; the service uses location if available. Entrance and parking details have not been invented.

## Checks

| Check | Result |
| --- | --- |
| ESLint / typecheck / production build | Passed |
| Unit + SEO | 79/79 |
| Content | 80 pages, 0 errors; 36 medical translations await clinical review |
| Main Playwright suite | 583 passed, 194 intentional skips, 0 failed/flaky; Chromium/Firefox/WebKit |
| Consent / legacy API mock | 26/26, 0 failed/flaky |
| Axe | 48 scans, 0 violations |
| Screenshot evidence | 80 desktop/mobile/light/dark template captures plus additional previews |
| Dependencies | 0 known vulnerabilities in the saved audit |

Checks covered all 80 SSR URLs/metadata, 404s/redirects, 39 remembered-language scenarios, themes, keyboard/focus/errors, optional email, safe draft templates, map/icons, and the absence of Google requests or form-data leaks. Widths: 320/375/390/768/1024/1440 px. The 194 skips are repeated visual matrices run only in Chromium. Functionality is checked in all three engines. Reflow at 200% was checked through an equivalent CSS viewport; a complete spoken NVDA/VoiceOver assessment is not claimed.

## Lighthouse

Median of three runs per page, mobile 390×844, DPR1, standard simulated mobile throttling. These measurements describe the local production build, not visitor field data.

| Page | Performance | Accessibility | Best Practices | Preview SEO | Lab LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| home | 89 | 100 | 100 | 69 | 3.68 s | 0 |
| service | 100 | 100 | 100 | 69 | 1.21 s | 0 |
| contact | 100 | 100 | 100 | 69 | 1.06 s | 0 |

Home is one point below the Performance ≥90 target. The portrait has eager/high priority, with an optimized mobile image of approximately 7 KB and no layout shift. The image-LCP simulation includes early framework JavaScript dependencies. Approximately 63 KB of compressed validation code was removed from the initial load. A single intermediate score of 97 does not replace the final median of 89. This is a measured limitation, not a claim of passing field Core Web Vitals.

SEO 69 is expected because of intentional noindex: the only failed weighted SEO audit is `is-crawlable`. Indexing was not enabled to improve the score. Canonical URLs, metadata, JSON-LD, preview sitemap/robots and separate synthetic indexable/hreflang clusters are covered by SEO tests.

## Preview publication

<https://dr-nikolay-stanev-preview.emilevi4.chatgpt.site/en> is a public client-review link without a custom domain and with noindex. Native Sites deployment succeeded, and public access was confirmed. Browser checks on the public URL covered home, opening the modal, and choosing English followed by a return from the root to `/en`.

Sites serves a separate Worker snapshot of all 80 pages from dedicated Next.js build `RHyiBXx1NWiVHOemDp97q` with the correct `SITE_URL`. The original Next.js project is preserved. HTML/RSC bytes pass through unchanged; the framed Flight fix is covered by a regression test. Eight Worker unit tests and validation of all pages/assets passed. There is no live Google SDK, enquiry delivery or durable consent journal.

## Confirmations required before an official launch

Legal operator/privacy contact/domain/processing rules; publication rights for photos and logo; medical and human language review; current use of the email from the 2023 clinical list; working hours/visit arrangements and course/children's-event details. Full list: [content-gaps.md](./content-gaps.md). These details have not been invented or incorrectly marked approved.

Machine-readable results: [browser](./qa/composer-map-summary.json), [mock](./qa/consent-form-summary.json), [Lighthouse](./qa/lighthouse/summary.json), [audit](./qa/dependency-audit.json). Animation plan: [animation-spec.md](./animation-spec.md); proposed decorative animations are not described as already implemented.
