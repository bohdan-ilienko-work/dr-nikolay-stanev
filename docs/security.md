# Security and privacy implementation notes

This repository is a local preview with disabled automatic server delivery and disabled real analytics. The controls below describe the implementation and its limits, not certification, legal approval or proof of distributed production protection. Publication and hosting decisions remain separate.

## Data flows and trust boundaries

The website serves local page content, fonts, photographs and the CookieConsent library from its own origin. The clinic map is a locally served SVG with bounded OpenStreetMap geometry and visible ODbL attribution. It loads no external map SDK, iframe or raster tiles at runtime. Google Maps opens only after a user chooses directions; origin is omitted and this site does not request device geolocation. There are no CDN fonts, chat widgets, advertising pixels or external error-reporting services. A telephone link opens the user's call handler.

Common facts are typed and source-linked. Public evidence and owner publication permission are distinct. Unknown values remain null. Scientific correspondence alone is not repurposed as appointment evidence. A separate 2023 clinical listing (S14) supplies a candidate recipient for a user-reviewed local email draft, still needs-confirmation and unapproved for publication. It is not an approved privacy contact. Local photo use is documented separately from publication rights.

HTML uses React escaping. JSON-LD is serialised with `<` escaped as `\u003c`; it must never receive arbitrary form HTML. Remote image sources are not generally permitted. Any new external image source, embedded widget, analytics endpoint or provider requires a deliberate configuration and privacy review.

## Visitor message composer

The normal appointment page and the modal use `src/components/appointment` and `src/lib/appointment`. The explicitly enabled mock profile keeps the legacy demonstration form on the standalone page; it does not change the modal composer. It validates an adult name, one contact method, communication language, intent, policy acknowledgement and an optional reason of at most 500 characters on the client. The reason is free text and can contain sensitive information despite the visible request not to include diagnoses, detailed history, child identifiers or documents; the application does not claim to detect or remove all health information. No uploads are provided.

Draft fields stay in the component state/DOM for the current page. The composer does not call `POST /api/inquiries`, write its fields to cookie/localStorage/sessionStorage, or include them in website HTTP URLs, analytics or logs. Closing the modal unmounts the composer and its local state. The standalone page remains a normal appointment route, and the browser may manage its own autofill/history according to user settings.

After review, an explicit mailto handoff encodes the draft in the URI for the user's email application. This is a deliberate exception to the ban on putting contact data in site navigation URLs; it is not a server request or automatic delivery. The user checks the candidate recipient and sends the email themselves. The external app/provider and recipient then control their copies and retention. Clipboard copying is also explicit; closing the site dialog cannot delete clipboard copies or external email drafts. No appointment is marked accepted by these actions.

Opening the modal suspends the analytics gate, and private composer elements/handoff links are excluded from click collection. The gate can resume only after checking current consent on close. The standalone appointment route remains outside the analytics allowlist. Real GA4 remains off. Final controller identity, legal basis, privacy contact and any future server retention rules are still unresolved.

## Legacy enquiry endpoint

`POST /api/inquiries` accepts JSON and validates it independently of the browser with the shared Zod schema. Its body reader enforces the 8 KB bound while reading the stream. The schema rejects unknown fields, trims and NFC-normalises a 1–100 character name, excludes control characters, validates the selected contact method, checks international phone numbers and limits email length. Only `patient`, `course` and `event` intents are accepted; `courseId` is whitelisted. The empty `website` field is a honeypot.

This separate server contract has no reason/medical-description field and rejects unknown fields, including the new composer’s reason. It has no attachment, child-name, birth-date, image or treatment-history input. It is authoritative only for callers of this API; the new local composer does not post to it. Responses contain safe status/field codes rather than contact details, stack traces or provider exceptions. Its legacy demonstration UI localises those codes, focuses the first invalid field and announces results.

Browser-origin checks compare the submitted Origin with the request protocol and validated incoming Host. The Host-based development handling is necessary because Next dev can normalise `Request.url` to localhost while the browser uses 127.0.0.1. Requests marked cross-site are rejected. This is a same-origin control, not authentication, a proof of a human visitor or a complete abuse-prevention system.

The local limiter allows five attempts per minute per transient key. It uses an in-memory Map and a process-random HMAC key rather than storing a raw forwarded IP in the rate-limit bucket. Untrusted clients can supply forwarding headers unless a future edge strips and replaces them. Before deployment, configure trusted proxy/host handling and a shared limiter for all workers/instances; a process restart resets the current local Map. Do not describe it as distributed production protection.

Disabled mode returns 503 and neither stores nor forwards the request. Mock mode returns an explicit mock success with `accepted: false`, retains no archive and does not claim a real appointment or message delivery. Provider selection currently returns no transport. The transport interface includes timeout/AbortSignal handling for future use; a real provider must report actual acceptance before an accepted response is possible.

Names, phones, email, request bodies and diagnoses must not enter application logs, analytics, website HTTP URLs or persistent browser storage. Tests use synthetic contacts and avoid recording real personal data in snapshots. The explicit, user-reviewed mailto/clipboard handoff described above is handled separately. The form remains an organisational contact flow, but that does not settle its legal basis. Before real delivery, define the controller, purpose, basis, recipients, retention/deletion, privacy contact, recipient address and provider configuration.

## Consent storage, theme and language

`stanev_consent` is a necessary host-only cookie, `Path=/`, `SameSite=Lax`, Secure on HTTPS. It records accepted categories, revision, timestamps, a random consent ID and policy/UI acknowledgement metadata. Acceptance and refusal have the same maximum 180-day project retention. This chosen period is not presented as a statutory universal rule.

`stanev_theme` is an optional localStorage JSON record containing only a theme and `expiresAt`, capped at 180 days. The bootstrap reads it only after validating unexpired, current-revision preferences permission with acknowledged policy/UI versions. Without a valid saved choice, the initial mode is System and follows the OS. Merely visiting does not create `stanev_theme` or a consent-decision cookie. Before mode selection, the menu explains that the choice will be remembered. An explicit Light, Dark or System choice is the action used to permit only the preferences category through the CMP; it does not grant analytics permission and needs no separate Remember action or additional dialog. The optional theme record waits for successful decision storage and server acknowledgement. Failure leaves the current appearance transient rather than silently persisting it.

next-themes is mounted only after preference consent. The adapter owns the JSON/TTL format and prevents the library's plain-string storage fallback from rewriting a removed theme. Revocation removes the optional record and returns the selected mode to System. Invalid, expired or revised consent closes optional gates, clears stale preferences and asks for a new choice where the active configuration requires a banner. Explicit language URLs remain authoritative. A later user request adds the separate preference cookie described below.

Closing settings, scrolling or doing nothing never grants permission. The explicit theme-selection action is distinguished from merely opening the menu and is preceded by the preferences-memory explanation. Cookie settings remain available without accepting analytics. In disabled analytics mode there is no automatic banner and no analytics category. Mock mode exercises the complete UI without reaching Google.

The informed-selection copy uses UI text version `2`, while policy version `1` and the default environment consent revision remain unchanged. A stored decision acknowledging an older UI text version is invalidated; continued browsing does not manufacture a replacement permission.

`stanev_locale` is a first-party, host-only preferences cookie containing only `bg`, `ru`, `en` or `fr`, with `Path=/`, `SameSite=Lax`, a maximum age of 180 days and `Secure` over HTTPS. Language controls explain memory before selection. An explicit choice permits only preferences through the CMP; analytics permission is neither added nor reset. The cookie is written and verified only after current, unexpired preferences permission has an acknowledged decision. Existing permission may be reused without resetting its version, decision time or saved theme. The draft composer’s communication-language field is separate and never writes this cookie.

The proxy validates the four-value allowlist and acknowledged consent before using a saved locale. Bare addresses receive `307`, `Cache-Control: private, no-store` and `Vary: Cookie`, including the Bulgarian fallback; explicit locale URLs keep their own language. This avoids caching one visitor’s choice as a permanent redirect. The language link refreshes an earlier cached root redirect before navigation when saving succeeds. No cookie is written merely by visiting or opening a language menu. A failed acknowledgement permits transient URL navigation without saving the language; revocation, consent expiry or invalid revision removes it. Language anchors remain ordinary links without JavaScript and support normal new-tab shortcuts, which do not manufacture preference permission.

## Consent acknowledgement endpoint

`POST /api/consent` has same-origin checks, a JSON-only contract, a 2 KB application body limit, strict schema and an in-memory per-consent-ID limiter. It accepts only `consentId`, policy/UI versions, locale, category booleans and an action (`accept`, `reject`, `update`, `withdraw`). The server adds its own time. Names, phone, email, complete URL, IP and User-Agent are excluded from this record by schema.

`MockConsentLogStore` acknowledges but intentionally discards the record. There is no GET journal endpoint, exported journal listing or durable audit trail. The mock demonstrates the store interface and decision flow; it is not proof of production consent evidence. A future store needs retention, deletion rules, durable writes, controlled access, operational monitoring and an approved deployment configuration. A pseudonymous consent ID must not become a marketing identifier.

New optional permission waits for verified cookie storage and a successful acknowledgement. CMP, browser-storage or acknowledgement failure leaves analytics disabled. Saving an unchanged choice can explicitly retry a failed acknowledgement. Withdrawal closes the gate and clears optional state independently of journal availability; successful logging is not a condition for honouring withdrawal.

## Analytics preparation

All analytics goes through `AnalyticsAdapter`. In the delivered preview, real GA4 is disabled even if someone provides a measurement ID: local/preview release conditions, a provider-backed acknowledgement, a public-ready gate and CSP do not permit activation by an environment flag alone. Mock events are bounded local diagnostic data after consent, not a queue to be sent later. No pre-consent event is buffered.

The route allowlist is exactly the locale-prefixed home page, `/about`, catalogue `/services`, `/contact` and `/education`. Forms, clinical service details, children, courses and policies are excluded. Only approved event names and placement codes are accepted. Custom event parameters contain language, general page type and placement; standard page information uses registry-derived paths/titles and at most referrer origin. Query strings, hashes, form contents, disease/service enquiry details and patient identifiers are not forwarded. A contact-button click is not a completed appointment.

Crossing the measurement boundary closes the adapter gate before a full document navigation. The future Google implementation uses Basic Consent Mode: no tag, preconnect, cookieless ping or pixel before consent; default denied signals precede the granted analytics update and configuration. Advertising signals remain denied. Manual page views are deduplicated, Google signals and advertising personalisation are disabled, cookie expiry is capped at 180 days without automatic renewal, and page URLs/referrers are explicitly sanitised.

Revocation sets the GA disable flag, removes first-party `_ga*` cookies across applicable host/domain/path variants and prevents new events. A document with an already loaded SDK verifies that the refusal cookie is present, starts a best-effort keepalive journal request and reloads immediately without awaiting journal acknowledgement. A failed or hanging journal cannot postpone that reload. If refusal-cookie verification fails, the gate stays closed in the current document and an automatic reload is avoided so it cannot restore an earlier permission. Deleting a script element alone is not treated as withdrawal. Withdrawal does not automatically delete data previously sent to a real provider.

Before any future GA4 launch, approve the operator/privacy contact/domain, durable journal retention and Google processing/international-transfer review. Review the actual account settings: Enhanced Measurement, advertising links and user-provided data must remain off; the intended user/event retention is two months without activity-based reset. That is not a promise about all aggregated reports. Run new browser tests against the actual SDK and real payloads; current mocked/intercepted tests do not prove external SDK behaviour.

## Headers and future hosting

`next.config.ts` supplies `X-Content-Type-Options: nosniff`, frame restrictions, a limited Permissions Policy, Referrer Policy and an explicit CSP. The current CSP restricts default, scripts, connections and fonts to self, blocks frames/objects and arbitrary external image URLs, and permits local image data/blob use. Inline scripts/styles are currently needed for Next.js hydration, theme bootstrap and framework styling; development additionally permits eval and WebSocket connections.

This is a documented local baseline, not a completed hosting security policy. After selecting infrastructure, replace broad inline allowances with an appropriate nonce/hash strategy where supported, remove development allowances, validate trusted hosts/proxies and body limits at the edge, review caching and access logs, and apply HTTPS/HSTS according to the real origin. Do not fix CSP failures by adding wildcard third-party origins. Enabling GA4 or a provider would require a narrow, reviewed policy change as well as application gates.

Preview `noindex, nofollow` and an empty sitemap control indexing intent only. `robots.txt` deliberately permits access so robots can read noindex; neither noindex nor robots protects private information. A future private preview needs actual access control. Local request data and draft legal information must not be published merely because a build succeeds.

## Verification limits

Unit and Playwright tests cover malformed input, origin validation, limits, disabled/mock delivery, cookie/storage lifetime, independent categories, refusal/revocation, expiry/revision, fail-closed behaviour, safe payloads and absence of Google requests. The complete QA results belong in `qa-report.md`.

No penetration test, legal review, human clinical approval, real provider delivery, durable consent audit, deployed TLS/CSP verification or field performance measurement is implied. Those are explicit future release tasks, with blocking data tracked in `content-gaps.md`.
