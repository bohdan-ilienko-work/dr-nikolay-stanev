# Implementation decisions

Recorded on 12 November 2026. The Markdown specification and cookie/analytics addendum define the initial scope; the attached Word versions were also read and compared in `document-comparison.md`. Later explicit user instructions take precedence over visual defaults in the original specification. Documents are project inputs, not authority to deploy, send messages or connect external accounts.

## Application and routing

- Use Next.js 16 App Router, strict TypeScript, React, local structured JSON content and server rendering. There is no CMS, separate backend service, database, admin area, booking calendar or payment flow.
- Keep one typed registry for 20 content routes and four required locale prefixes. Route suffixes remain shared Latin slugs; visible text, metadata, labels, errors and policies are translated. Unprefixed URLs use a private, non-cacheable 307 to an acknowledged saved language, or Bulgarian when none is valid. Locale-prefixed trailing-slash normalisation remains 308. Unknown locale/service/course URLs remain genuine 404s.
- Use next-intl with explicit-URL authority, browser detection and its automatic locale cookie disabled, and metadata-owned language alternates. A later explicit user instruction adds the separate consent-protected `stanev_locale` cookie for unprefixed addresses. Preserve the equivalent route on language change. The person and Dentiko remain separate entities in data and JSON-LD.
- Use `.next-dev` for the user-facing development server on 3000, `.next` for production QA on 3001, and an isolated `.next-mock-prod` build on 3002 for consent tests. Browser QA uses production output so active editing and hot reload cannot invalidate consent state assertions.
- Pin dependency versions and one pnpm lockfile. `.nvmrc` recommends Node 24.22.2; `package.json` accepts the documented compatible Node 24 range. The lockfile and `package.json` are authoritative for package versions.
- Keep ESLint 9.39.5 for the current Next.js plugin peer compatibility, and use Prettier 3.10.1 for source formatting. A targeted workspace override raises affected transitive minimatch versions to 11.0.1; dependency-audit results are recorded with final QA rather than inferred from the override alone.

## Visual direction and later user changes

The first implementation followed the specification's green/cream palette and labelled missing-photo compositions. The user rejected that visual result and requested a lighter, warmer editorial direction, a real doctor portrait and a more restrained theme control. The final visual direction replaces the original green palette. A later theme instruction supersedes the intermediate light-first choice and restores the System default:

- Without a valid saved choice, the site starts in **System** mode and follows operating-system changes. Explicit Light, Dark and System choices remain available. The earlier light-first decision is historical and superseded; the warm palette remains unchanged. Mere visits do not create a preference or decision cookie.
- Warm ivory, sand and rose surfaces replace the original green surfaces. Main colours are `#FAF7F1`, `#F0E5D9`, `#DBB5A6`, `#A86658` and `#302E2B`; a darker accent such as `#935044` is used where text contrast requires it. Dark mode is warm graphite. Actual semantic assignments live in `src/styles/tokens.css`.
- Use Playfair Display and Manrope, local fonts, asymmetric portrait-led composition, editorial copy, service rows with separators and a calm visit sequence. No gradients, generic feature-card grids, dashboard-like controls or invented testimonials.
- Theme selection is an icon-only 44 px trigger with a small labelled light/dark/system menu, checked state and keyboard/focus support. A large native “System” select is not part of the final header.
- Remove technical missing-photo labels and placeholder keys from the visitor-facing composition. Keep unknown values and the editorial gap registry in source. Missing photographs do not justify generated or stock people presented as the doctor or patients.

`DESIGN.md` describes the current direction. These changes record the user's instruction; they do not claim that every final composition received owner approval.

## Genuine portrait and publication rights

The user explicitly requested finding and using a genuine doctor photograph in the local preview. Labelled official profiles at the Prof. Andreeva site and Dentiko supplied source context. The hero attachment was discovered through the published WordPress media API, not a guessed URL, and has a published credit to Daniela Bogdanova / Daniela Bogdanova Photography. A smaller Dentiko portrait supports the biography.

Source URLs, source-page URLs, dimensions, file sizes, focal points, localised alt text, credit and pending permissions are recorded in `src/content/placeholders.ts` under `mediaManifest`. Public profile availability and the user's local-use instruction are not copyright or subject publication permission. All assets retain `approvedForPublic: false`; `PHOTO_RIGHTS` remains a publication gate. No face recognition, inferred photograph date or inferred current practice location is used as evidence.

## Facts, translations and clinical review

Use the supplied service list and verified primary-source contact/biography facts. Evidence status is distinct from owner publication approval. Unknown hours, formal specialist status, doctorate year, equipment particulars, course details, child-event details and legal identity are not filled with plausible guesses. The doctor's published timetable and clinic hours remain separate; visitor copy asks people to agree a time by telephone.

English is the editorial source. BG/RU/FR content was translated in a separate GPT-6 Luna pass, then independently audited and corrected by an agent; the audit is recorded in `translation-review.md`. Human language, legal and doctor review remain outstanding. Clinical pages keep pending medical-review status with null reviewer/date. No model pass or successful build promotes a draft to publication.

The website offers neither diagnoses nor clinical outcome guarantees. Continuing education does not automatically add services or confer a formal specialist title. A historical teaching event on 1 February 2025 is not evidence for the instrument-removal course's programme or next date.

## Enquiries and consent

The verified direct telephone remains the reliable appointment channel. A later explicit user instruction replaces the visitor-facing disabled/mock form with a local message composer and a modal opened from ordinary appointment links; the standalone appointment URL remains available. The composer accepts contact details and an optional brief reason (up to 500 characters), validates them locally, and shows a reviewable draft. The visitor may copy it, open it with mailto in their email app, or call. No composer fields are posted to the site API, analytics or persistent browser storage. Closing the modal unmounts its fields; it does not erase copied text or drafts already handed to another app. There is no automatic sending or confirmed booking. No file upload or dedicated child/medical-history fields are added; the UI asks users to omit sensitive detail.

The separate legacy POST /api/inquiries contract remains disabled/mock for technical verification and future transport work. It is not used by the new composer. The explicit mock profile retains the old demonstration form on the standalone appointment page for regression checks; the normal page and modal use the local composer. Real provider wiring remains unavailable. The optional reason is an explicit user scope change from the original specification; it is not claimed to be automatically screened for health information.

The user's later mailto-specific instruction makes email optional in the local composer. An empty email is accepted and omitted from the message; the sending email app identifies its sender. A nonempty email must still be valid. A chosen telephone reply still requires a valid number. The legacy mock API contract remains stricter and unchanged. Validation modules (Zod and telephone metadata) load only when preparing/submitting a form, with pending, failure and unmount handling; initial website navigation does not download them. Template construction stays dependency-free. This removes roughly 63 KB of compressed initial JavaScript without changing the visual design.

The addendum supersedes the initial specification only for preparing cookie consent and analytics. Use the local MIT CookieConsent library, not a SaaS quota or CDN. Disabled analytics has no automatic banner or analytics category; mock mode permits complete local acceptance tests without Google requests. No real Google service or Search Console configuration is performed.

The first-party consent cookie retains decisions for 180 days, including rejection. Theme localStorage remains opt-in and TTL-bounded. The theme menu displays the memory explanation before selection; explicitly choosing Light, Dark or System is the action used to permit the preferences category through the CMP. There is no separate Remember button or additional dialog, and this action never grants analytics permission. The preference record is written only after the decision is stored and server-acknowledged. next-themes is mounted only after valid preference permission; the consent-aware SSR bootstrap otherwise follows System. Its redundant client bootstrap is a non-executable data block to avoid inline-script mount warnings. Withdrawal deletes the stored theme and returns System. Consent expiry/revision invalidates optional permission.

Analytics uses a narrow registry allowlist and allowlisted event payloads, with no pre-consent buffer. Crossing to or from excluded routes causes a document load after closing the SDK gate. A mock `POST /api/consent` acknowledges changed decisions without retaining a journal. Logging/storage failure closes the gate, while withdrawal is enforced independently. A durable journal, retention agreement, legal review, production CSP and actual SDK verification remain future work.

## SEO and release boundary

Default preview is `noindex, nofollow` in HTML and HTTP headers, with an empty sitemap and no Google integration. Robots may read the noindex rule; it is not access control. Public mode requires HTTPS-origin validation and strict content/fact/legal/rights preflight. Draft and noindex translations never form an indexable hreflang cluster.

Metadata, canonical, language alternates, sitemap and JSON-LD are implemented locally. Service data has no fabricated prices, offers, ratings or events. Google Search Console and any claim about future search ranking are outside this task.

Development readiness, editorial publication readiness and deployment are separate states. Final automated and manual QA findings belong in `qa-report.md`; they do not remove the gaps listed in `content-gaps.md`.

## Supplied logo

A later explicit user instruction adds the supplied original PNG to the left of the existing text wordmark. The image is copied unchanged into `public/brand/stanev-logo.png`, then reused by a shared Brand component for the header, mobile menu and footer. It is treated as client-provided artwork; its authorship and public reuse licence remain unconfirmed. Responsive navigation switches early enough to keep the complete localized name readable.

## Language flags and preference storage clarification

A later user request adds decorative local SVG flags beside native language names, including the current language, footer and mobile menu. Readable names remain the accessible choice labels; `translate="no"` prevents browser machine translation from changing the native names. There are no emoji or remote flag assets.

The user asked whether preference storage without cookies avoids consent, then explicitly requested automatic memory of an informed theme choice and a System default. The later remembered-language instruction supersedes the earlier URL-only storage rule; an explicit locale URL remains authoritative. Theme memory still uses category-specific permission, now collected through the clearly explained theme selection itself, without a separate Remember step. localStorage is not treated as exempt merely because it is not a cookie. The EDPB final technical-scope guidelines leave exemption analysis to the particular case and relevant national guidance. Bulgarian CPDP guidance is the local reference for preference storage; CNIL interface-customisation examples are context, not a substitute. The implementation does not claim that a model or library has approved the final legal basis or wording; see `sources.md` for primary references.

The informed theme-memory interaction advances the acknowledged UI text version to `2`; policy version remains `1` and the default configured revision remains `1`. Earlier UI acknowledgements are invalidated rather than reused as approval of the new explanation. Public policy prose keeps its policy version and does not hardcode the technical UI revision.

## Clinical email and local map follow-up

A 2023 clinical prevention-programme list (S14, page 2, row 19) publishes the same email beside Dr. Nikolay Vasilev Stanev’s name. This is distinct evidence from the 2022 scientific correspondence address (S05). The local preview may prefill that candidate recipient with a current-use warning; the Fact remains needs-confirmation and approvedForPublic false. Old addresses/phones from that historic list are not substituted for Dentiko. The email is not promoted to a privacy contact or proof of current booking acceptance.

A later map request is implemented with locally served SVG derived from bounded OpenStreetMap data, not an external runtime widget or cached raster tile set. Official Dentiko contact-page embed data provides the address point and address/building identifier; neither establishes the doctor’s business listing, entrance, floor, parking or accessibility. Visible attribution and provenance are retained. External directions omit origin so the maps app, not this site, manages the starting location. See map-implementation.md and MAP01/MAP02.


## Remembered language override — 13 November 2026

The user explicitly requested that selecting English also make a later visit to `/` open English. All header, mobile-menu and footer language controls now disclose memory before selection. Their explicit action uses only the preferences category; after the decision acknowledgement, `stanev_locale` remembers one of the four supported locales for up to 180 days. It neither grants analytics nor resets an existing theme. The proxy uses this choice only for unprefixed URLs and validates consent before reading it; an explicit locale URL still wins. No browser-language detection is added. Unprefixed redirects are now private, non-cacheable 307 responses with `Vary: Cookie`; the former unconditional `/` → `/bg` 308 is superseded. Withdrawal or invalid/expired permission clears optional language storage. This change does not save the private composer’s communication-language field.


## Motion and evidence follow-up — 13 November 2026

Later user instructions replace the initial home-only, restrained reveal plan with clear left/right entrances throughout all page templates. Functional state, focus, consent and links stay independent of motion. Reveals use shared IO/WAAPI (560/480 ms); FAQ height opens and closes over 280 ms. Reduced motion is immediate. Pointer-origin focus preserves a pressed block’s current position until the native click target is acquired; keyboard focus completes it immediately. This prevents animated controls from moving away between press and release.

All decorative smile artwork was removed. A real, sourced Dentiko waiting-area photograph replaces the family illustration. Its rendered frame is capped at 480×300 px; the children’s hero pairs text and image in two columns from 1000 px and stacks them below. Clicking the appointment backdrop closes the modal only if the press also began outside; an inside drag does not discard the draft.

The user requested a dedicated education/qualifications page. `/[locale]/about/qualifications` adds four localized routes, bringing the total to 84. Ten evidence-backed records, an authentic university abstract cover and original source links replace invented certificate imagery. The 2022 label identifies the abstract and announced doctoral procedure, not an inferred diploma date. Desktop About navigation groups biography and qualifications; mobile exposes the second item beneath About.

The new source and motion changes remain local. Updating the existing public Sites preview requires the user’s explicit approval, as requested in this conversation.


After reviewing the local changes, the user explicitly requested publishing the completed update to the existing Sites preview. This later instruction authorizes that deployment after checks; it supersedes the earlier wait-for-approval step for this update. The audience and generated domain stay unchanged.
