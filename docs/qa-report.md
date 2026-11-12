# Final verification

13 November 2026, Europe/Sofia. Final local production build: `JAnKzbdaVknMShnDWNNiy`, source `7de43a5`. The main functional run and Lighthouse used `ya-mYS4T5de15V_Ga2ch5`; the later change was limited to desktop-header spacing/typography and checked separately. Portable local-server instructions are in [README.md](../README.md); start the development server before opening <http://localhost:3000>, with `/bg`, `/en`, `/ru` or `/fr`.

## Implemented scope

21 pages × BG/RU/EN/FR — 84 URLs. Routes, SEO, Light/Dark/System themes, remembered preferences, SVG flags, contacts, local map and mailto composer remain in place. System is the initial mode; explicit choices are stored through the existing preferences mechanism after acknowledgement. Live Google services are not connected.

- Left/right block entrances appear across templates: 560 ms and 56 px on desktop, 480 ms and 24 px on mobile, once when entering the viewport. Hero, portraits, primary logo and map remain static. Content is visible without JavaScript, reduced motion cancels effects, and keyboard access never waits for motion. A pointer-pressed block retains its position until the native click target is acquired.
- FAQ smoothly opens and closes over 280 ms, including long translations and rapid repeated toggles. A closed answer immediately becomes inert/aria-hidden; its links leave the Tab order. Without JavaScript, answers remain available through the corrected noscript fallback.
- Clicking the backdrop closes the modal; pressing inside or dragging from a field to the outside does not. The existing mechanism clears the draft, without inventing a delivery confirmation. Email remains optional.
- All decorative smiles have been removed. The genuine Dentiko waiting-area photo is capped at 480×300 px. The children-page hero places text and image in two columns from 1000 px and stacks them below that width.
- `/[locale]/about/qualifications` contains 10 sourced records, a genuine MU Varna 2022 dissertation abstract and links to primary sources. Biography and education are grouped under the desktop About menu and mobile navigation hierarchy. The compact introduction includes an education/research column. The NHIF answer is simplified and directs visitors to the doctor/reception for details.

## Checks

| Check | Result |
| --- | --- |
| ESLint / TypeScript / production build | Passed |
| Unit + SEO | 93/93 |
| Content | 84 pages, 0 errors; 36 clinical translations await review |
| Chromium / Firefox / WebKit | 691 unique scenarios verified, 194 intentional visual skips, 0 unresolved failures |
| Consent / legacy API mock | Final 26/26, including cookies, theme memory and private-dialog isolation |
| Axe | 48 final local scans + 8 public scans of the new page; 0 violations |
| Desktop header | 4 languages × 1361/1440/1600 px: name on one line, 50 px CTA, no overflow; additional EN/FR element-boundary checks through 1920 px |
| Sites adapter | 11/11; 84 HTML and 420 RSC/segment responses match byte-for-byte by SHA |

691 is the number of unique verified scenarios, not a claim of one uninterrupted passing run. The full run produced 682 passes / 9 assertions incompatible with the new UI: 44 px floating-point rounding, contrast during an entrance effect and a selector for CSS-clipped inert FAQ links. After correcting the harness, 27 targeted reruns produced 26 passes / 1 stalled wait for native `finished`; all 6 composer axe checks then passed with a bounded wait for the final visual state. No scenario was weakened by bypassing a real action or forcibly completing an animation. The history and exact case-key reconciliation are retained in JSON.

Browser checks cover 320/375/390/768/1024/1440 px, every locale, light/dark palettes, System, keyboard operation, reduced motion before and during an effect, JavaScript off, real pointerdown/up events, and the absence of Google/PII requests. Chromium's layout-shift observer measured 0 at 390/1440; the lack of support for this observer in Firefox/WebKit is recorded separately. Field performance, FPS and a formal spoken NVDA/VoiceOver assessment are not claimed.

## Lighthouse

Three identically configured mobile runs per page, 390×844, DPR1, standard simulated mobile throttling. Measurements describe the functional build before the final cosmetic header adjustment.

| Page | Performance before → after | Accessibility | Best Practices | Preview SEO | Lab LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| home | 89 → 88 | 100 | 100 | 69 | 3.83 s | 0 |
| service | 100 → 100 | 100 | 100 | 69 | 1.36 s | 0 |
| contact | 100 → 100 | 100 | 100 | 69 | 1.36 s | 0 |

Home remains below the Performance ≥90 target; no speed improvement is claimed. Previous lab LCP was 3.68 s. SEO 69 is expected because of intentional noindex: the only failed weighted audit is `is-crawlable`. Indexing was not enabled to improve the score. Complete results and the previous baseline are retained.

## Publication

Following the user's latest explicit request, the existing public preview was updated: <https://dr-nikolay-stanev-preview.emilevi4.chatgpt.site/en>. Native Sites deployment **succeeded**, version **3**, with the public audience preserved. The domain and live Google services were unchanged.

- Sites source: `f2be6847f003b28498cede268e7d98d766de5e27`.
- Dedicated Next build: `Y18II4WeD9p555U3fnQgp`, with the correct `SITE_URL`.
- Version: `appgprj_6af6368ee0b081918a319e24b2fd0999~appgver_c027ffb9eccc81919722e58af38217ce`.
- Deployment: `appgdep_6af6520cc1ac8191a50a497ed7ca340e`.

The Worker includes all 84 pages and 56 image variants, with 10,325,459 raw bytes / 8,301,447 gzip bytes. Reversible Z85 encoding keeps the bundle within the limit without changing quality or removing assets. HTML/RSC is not edited through string replacement; framed Flight retains its original bytes. The internal animation-plan draft is not published. Public verification of version 2 confirmed images, source links, FAQ, modal, remembered EN, the absence of React/runtime errors, and the absence of Google/personal-data requests. Final version 3 passed all 12 header states, About → qualifications navigation, the 480×300 children-page hero check and native backdrop/focus checks, with no React/runtime errors. The smallest measured gap between the name and navigation was 18.45 px. Public screenshot evidence was captured after fonts and images loaded.

## Remaining materials and approvals

Diploma and course-certificate scans were not found in the checked sources; none have been invented. 2022 refers to the dissertation abstract/doctoral procedure, not an asserted diploma issue date. Profile-supported degree and training claims are distinguished from a formal clinical specialist qualification.

The original approvals remain necessary for an official launch: legal operator/privacy contact, photo/document rights, medical and human language review, current use of the candidate email address, working hours and course/children's-event details. Full list: [content-gaps.md](./content-gaps.md).

Reports: [main](./qa/motion-main-summary.json), [mock](./qa/motion-mock-summary.json), [public](./qa/motion-public-summary.json), [motion](./qa/motion-summary.json), [Lighthouse](./qa/lighthouse/summary.json). Implemented motion contract: [animation-spec.md](./animation-spec.md).
