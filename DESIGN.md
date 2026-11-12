# Modern Editorial design system

The visual system belongs to the personal website of Dr. Nikolay Stanev. It should feel warm, calm and precise, with the doctor, useful information and contact actions carrying the page. This is a small professional editorial site, not a clinic network, medical SaaS dashboard or course shop.

The later user feedback replaces the original green palette with the warm palette below. The latest theme instruction restores System as the default when there is no valid saved choice; the intermediate light-first decision is superseded. Retain explicit Light, Dark and System modes. Do not restore the rejected green surfaces or a large native theme select.

## Sources of truth

`src/styles/tokens.css` owns semantic colours, type sizes, spacing, radii, container values and motion tokens. `src/app/globals.css` owns page composition; `src/styles/motion.css`, loaded afterwards, owns shared functional motion. Component-specific CSS consumes those roles. This document describes the intended relationship between the tokens; it does not authorise introducing disconnected values into each component.

The design-md warm editorial reference informed hierarchy, rhythm and restraint. The specified Playfair Display / Manrope pairing and the user's final palette govern this site's identity. Do not copy another brand's wordmark, proprietary font, illustration or component styling.

## Colour

| Colour    | Role in the final direction                                                                 |
| --------- | ------------------------------------------------------------------------------------------- |
| `#FAF7F1` | Warm ivory canvas.                                                                          |
| `#F0E5D9` | Sand-tinted secondary surfaces and quiet section changes.                                   |
| `#DBB5A6` | Soft rose accent for limited compositional details.                                         |
| `#A86658` | Terracotta identity accent and selected surfaces, subject to pairwise contrast.             |
| `#935044` | Stronger accent for readable text and controls where the softer terracotta is insufficient. |
| `#302E2B` | Warm graphite text and dark grounding.                                                      |

Use the semantic `background`, `surface`, `surface-soft`, `text`, `text-muted`, `brand`, `accent`, `border`, `control-border`, `action-bg`, `action-text` and `focus` tokens. Decorative separators are not a substitute for sufficiently contrasted field borders. Do not assume every combination of palette colours is accessible.

Dark mode uses warm graphite surfaces and warm light text; it is independently tuned rather than produced by inversion. Keep the real portrait's skin tones natural. Soft rose is an accent, not an overlay covering every photo. Focus, hover, error and disabled states must work in both themes.

The current dark tokens are background `#25211E`, surface `#2F2925`, soft surface `#38302A`, text `#F6F0E8`, muted text `#CDC0B4`, accent/focus `#E6B8A6`, action background `#DBB5A6` and action text `#302E2B`. Light surfaces use `#FFFDFA`; interactive terracotta is `#935044` with white button text and `#7D4238` hover. Consult the token file for borders and other derived roles.

## Typography

Playfair Display carries H1, large H2 and short editorial statements. Manrope carries paragraphs, navigation, controls, labels and supporting headings. Fonts are served locally through `next/font`; Google Fonts requests must not occur while viewing the site. Keep Bulgarian/Russian Cyrillic and French diacritics legible, with the correct document `lang`.

| Element            | Desktop reference                        | Small-screen reference       |
| ------------------ | ---------------------------------------- | ---------------------------- |
| H1                 | 52–64 px, approximately 1.08 line height | 34–40 px, approximately 1.12 |
| H2                 | 36–44 px, approximately 1.15             | 28–32 px, approximately 1.2  |
| H3                 | 22–26 px, approximately 1.3              | 21–24 px, approximately 1.3  |
| Body               | 17–18 px, approximately 1.65             | 16–17 px, approximately 1.6  |
| Supporting copy    | 14–15 px, approximately 1.5              | 14 px, approximately 1.5     |
| Buttons and inputs | 16 px                                    | 16 px                        |

Display weight stays restrained. Maintain consistent negative display tracking and an approximately 60–72 character reading measure. Eyebrow labels may use modest tracking, but important instructions must not become tiny uppercase decoration. French text should wrap naturally rather than forcing smaller controls. Do not insert hero line breaks that only suit one language.

## Layout and rhythm

Use a content width up to 1240 px. Desktop follows a twelve-column editorial grid with 24–32 px gaps and approximately 32–64 px outer space; tablet reduces columns and keeps 24–32 px margins. Mobile uses one-column reading order and approximately 20 px margins, reducing to 16 px at 320 px.

The spacing scale is 4, 8, 12, 16, 24, 32, 48, 64, 80 and 112 px. The current fluid section token spans 56–104 px, with a 96 px reference step. Let short policy and practical pages remain proportionate; empty screens are not a luxury treatment.

The home page alternates at least four compositions: an asymmetric text/portrait hero, editorial text with real photography, service rows separated by rules, and a calm sequence of visit steps. Family and professional-teaching sections have their own density and emphasis. Do not wrap every paragraph or section in another rounded card.

Current buttons and fields use restrained 5 px corners. The hero portrait uses a clean rectangular composition rather than an arch; ordinary photographs avoid excessive rounding. Keep shadows rare and light. Pills are small labels, not the geometry of every control.

## Photography and identity

The supplied S artwork and carefully set localized wordmark carry the identity. Following the latest user request, all secondary smile marks and the empty Hello composition are removed, including the footer, children page and 404. The family section uses a genuine Dentiko interior photograph with recorded provenance; do not replace it with invented people or stock patients. Keep its frame compact at 8:5 and at most 480 px wide / 300 px high. The children page places this same static, eager-loaded image beside the hero text from 1000 px and stacks below; do not add a second photograph beneath the hero.

Use the genuine doctor portrait in the hero and an appropriate smaller biography portrait. Images have known dimensions/aspect ratio, localised alt and a recorded focal point; preserve the face at all breakpoints. The hero image should load promptly; secondary images may be lazy. No generated or stock person is presented as Dr. Stanev, a patient or an event attendee.

Other unprovided photographs are omitted or replaced by a composed editorial area without technical placeholder labels. Keep their missing-data state in `src/content/placeholders.ts` and `docs/content-gaps.md`. Local preview photo use is explicitly requested; public copyright and subject permissions remain pending in the manifest.

## Interaction and access

Desktop navigation uses readable links and collapses before collisions. Mobile navigation has labelled controls, Escape dismissal and focus return. Locale choices pair readable native language names with decorative local SVG flags; the names remain the accessible labels. The primary appointment action opens the local contact-draft modal with JavaScript and retains the independent appointment/contact page as its link fallback. Neither path implies a confirmed slot or a sent message.

The compact theme control is a 44×44 px icon trigger. Its small popover exposes three clearly labelled modes with checked state, arrow navigation, Escape and focus return. System is the initial selected mode without a valid saved preference, and remains a distinct selected mode even when its resolved colour matches Light or Dark. Before selection, the popover explains that choosing a mode will remember it. An explicit choice permits only the preferences category through the CMP; it never grants analytics permission. Memory is written only after the decision is stored and server-acknowledged, with a maximum 180-day TTL. There is no separate Remember action or extra dialog. Merely visiting writes no optional preference. Withdrawing preferences removes the saved mode and returns System. This documents the implementation; final operator/legal approval of the consent wording remains required.

Cookie controls follow the same typography and palette. Acceptance and rejection are equally prominent. At 320 px the initial mock banner takes space in document flow rather than covering contact or appointment actions; the settings dialog remains scrollable and operable by keyboard.

Use visible `focus-visible`, meaningful landmarks, a skip link, properly associated field labels/errors and an `aria-live` result. Aim for 44 px touch targets. FAQ answers remain in server HTML and become usable without JavaScript. Hydrated answers use a 0fr/1fr grid wrapper with inner content padding; closed answers are immediately inert and aria-hidden, and closing returns focus from an answer link to its question. SSR answers have no inert/aria-hidden so the noscript display override keeps links accessible. Do not communicate a state through colour alone.

Use the implemented motion tokens: feedback 160 ms, panel/theme 180 ms, status 150 ms and editorial reveal 560 ms desktop / 480 ms mobile. Functional actions, focus, errors and Escape never wait for effects. FAQ opens and closes through a 280 ms CSS grid-track transition with a 160 ms icon turn; aria-expanded and closed-region inert/aria-hidden change immediately. Rapid toggles reverse the current transition without timers, and reduced motion makes the final state immediate. Desktop arrows move at most 2 px with hover and a fine pointer. Appointment panels and preview/copy status changes are immediate on mobile or devices without hover. Cookie controls have no decorative entrance or artificial waiting.

`ThemeMotion` observes applied `data-theme` changes and enables only background, text and border colour transitions. It neither chooses a theme nor changes consent/storage. The initial System/saved palette is applied before paint without an entrance transition. Portraits, the supplied logo and map never receive filters, zoom or motion.

`EditorialMotion` uses one shared IntersectionObserver and WAAPI across page templates. The latest user request supersedes the previous home-only scope and 300 ms decorative limit. Explicit `data-motion="reveal"` blocks enter from alternating left/right directions; the default up direction is available for related/footer groups. Desktop uses 560 ms, 56 px horizontal or 24 px vertical; mobile up to 767 px uses 480 ms, 24 px horizontal or 16 px vertical. Opacity runs from 0.15 to 1 with `cubic-bezier(.22, 1, .36, 1)`. Optional per-target delay is capped at 120 ms.

The three visit-step text divs use 80 ms desktop / 40 ms mobile stagger. List items and numbers remain still, and the complete group is capped at 800 ms including every delay. Backwards-fill holds the initial frame only during a delay; there is no forward fill or post-completion inline styling. Never nest reveal targets so one piece of content receives compounded motion.

Apply the explicit markers to editorial headings/body blocks, service rows, FAQ items, course columns, contact text, related/aside and footer navigation groups. DoctorIntro text can reveal in both full and compact forms. The genuine clinic family-photo figure may enter as one unit opposite the family copy, without zoom, filters or an extra image animation. Hero, doctor portraits, supplied logo and map stay static. All smile animations and their artwork have been removed.

Already visible or passed content is skipped during hydration or scroll restoration. Below-fold content remains fully readable before JavaScript and while awaiting entry; observer threshold is zero. Each DOM element plays once. Keyboard/programmatic focus entering a pending or running group immediately leaves it static. A pointer press holds the current pose until the native click target is acquired, then settles the group, keeping the link under the pointer without delaying its action. Reduced-motion changes, resize and unmount cancel active animations; cleanup removes observers/listeners. There are no scroll listeners or persistent will-change declarations.

The detailed implemented contract is in `docs/animation-spec.md`. Completed local and published browser verification is recorded in `docs/qa-report.md`, including measurement limits. The user subsequently authorized publishing the completed update to the existing Sites preview. No scroll-jacking, autoplay video, glow, glass effects, decorative gradients, endless carousels or cursor-following decoration.

## Review

The About menu groups biography and Education & Qualifications on desktop; mobile presents the second route as a subordinate entry. The qualifications page uses a genuine university dissertation-abstract cover beside a ruled chronology of ten sourced records. Dates describe their actual evidence, and 2022 is the abstract/procedure year. No diploma scans, course certificates, awards or clinical specialty titles are invented. Compact doctor introductions use two columns: biography and a concise education/research summary, stacking on mobile.

Check the home, service, children, course and contact templates in all four languages, light/dark themes, at 320, 375, 390, 768, 1024 and 1440 px, plus the CSS viewport corresponding to 200% browser zoom. Inspect the genuine portrait crop, long French labels, menu collisions, button hierarchy, contrast and footer access. Capture and inspect actual browser results; automated overflow tests alone do not approve the design.

`docs/qa-report.md` records the completed checks and any remaining limits. This design document is not a claim of user sign-off, medical review or WCAG certification.

## Supplied primary symbol

The user supplied the S/tooth/swoosh/star artwork during implementation and requested it to the left of the name. Use `/brand/stanev-logo.png` unchanged beside the localized wordmark in the header, mobile menu and footer. Its dark blue ground and gold accent belong to the supplied artwork; they do not replace the warm page palette. The adjacent text supplies the accessible name, so the image alt is empty. The mark is 52 px on desktop, 40 px on mobile and 34 px on very small screens. Compact navigation starts before the combined mark and name collide with the menu.
