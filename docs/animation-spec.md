# Motion on Dr Nikolay Stanev's website

## Motion character

Use short, predictable transitions to orient visitors, clarify interface state and help them contact the doctor. The warm editorial design uses cream backgrounds, terracotta accents, warm graphite in dark mode, a genuine portrait and the supplied S mark.

The local build implements the P0 interface transitions and editorial entrances across the page templates. The entrance distances and timing below reflect the request for more noticeable motion from either side. The secondary smiles and Hello illustration have been removed. Browser verification is complete. See `docs/qa-report.md` for results and known limitations.

Routes, data, consent settings and contact methods stay independent of motion. System is the default theme. The existing preference mechanism remembers the explicit choice after explaining it to the visitor.

The hero, heading, portrait and appointment action are visible on first render without waiting for scripts or animation. The portrait and S mark keep their original size, shape and colours. Scrolling remains native and effects are short, without parallax, animated typing, bouncing teeth, glowing outlines, decorative gradients, autoplay or loops.

## Priorities

- **P0, interface feedback.** Menus, language and theme controls, FAQ, contact actions, address copy and the appointment dialog use short feedback. State, focus, errors and telephone links respond immediately.
- **Editorial entrances.** Headings, independent text blocks, service rows, FAQs, education, contacts, related links, asides and footer groups enter from alternating directions. One controller handles marked targets and avoids duplicate nested effects.
- **Photography and identity.** The family section shows a genuine photograph of the clinic. The figure enters as a unit without zoom, filters or distortion. The hero, portraits, S mark and map stay static.

## Component behaviour

### SiteHeader and MobileMenu

Opening by click or keyboard triggers a 180 ms fade with `ease-out` and up to 4 px of vertical movement on desktop. The mobile panel can move vertically up to 6 px over the same duration. The entrance plays on open. Dialog activation, backdrop lock and initial focus are immediate. Escape, the close button and navigation close the menu right away and return focus as appropriate. Reduced motion skips movement and the fade.

### LocaleSwitcher

The language list fades in over 160 ms, moving vertically by 3 px on desktop. Mobile and devices without hover use only the fade. The selected label and check update immediately, and the links go to their corresponding URLs. SVG flags stay static. Escape and focus return are independent of the entrance. Reduced motion opens the list immediately.

### ThemeSwitcher

The popover fades in over 160 ms and moves by 3 px on desktop, with fade alone on mobile and devices without hover. An explicit Light, Dark or System choice or a change to the OS palette while in System can trigger an actual palette change. Background, text and borders transition over 180 ms using `ease-state` after applying the theme. Photos, logo and layout remain static.

`ThemeMotion` uses one MutationObserver on the applied `data-theme` attribute and enables transitions temporarily through `data-theme-changing`. It observes the applied palette independently of theme selection and storage. The attribute is removed immediately under reduced motion. Unmount cleans up the observer, listener and timer.

Resolve the initial colours before first paint. Consent, server acknowledgement, local storage and error handling are independent of motion. Choosing a theme does not enable analytics. Reduced motion changes palette instantly.

### Buttons and AppointmentActions

Desktop hover transitions background and text colours over 160 ms with `ease-state`. The arrow moves 2 px over 160 ms with `ease-out` when the viewport is at least 768 px wide and the device has hover and a fine pointer. Touch uses a pressed state. Focus rings, `tel:` and navigation respond immediately. Reduced motion skips transition frames.

### FaqAccordion

Activation updates `aria-expanded` and starts a 280 ms `ease-state` CSS Grid height transition in either direction, using `grid-template-rows: 0fr` to `1fr`. An inner wrapper uses `min-height: 0` and clips overflow. Padding is on the nested content. The indicator rotates by 45° over 160 ms. Rapid clicks reverse the current CSS transition. Timers, `transitionend` and manual measurements are unnecessary.

Several items can be open. On closing, apply `aria-hidden` and `inert` immediately. Return focus to the question control first if focus is in the answer. The same behaviour applies at all widths and with no automatic scrolling. Reduced motion removes the transition, including when the setting changes mid-animation.

After hydration, the grid wrapper leaves the `hidden` state and uses `data-faq-enhanced` and `data-faq-open`. Server-rendered closed answers have `hidden` without `inert` or `aria-hidden`, so the existing noscript rule exposes text and links. Long translations open to their natural height.

### ServiceList

Service headings transition colours over 160 ms. The arrow moves 2 px on hover or visible focus on desktop, and stays static on mobile and devices without hover. Keep the row itself static during feedback. Headings and descriptions are immediately available. Reduced motion changes state immediately and preserves visible focus.

### Shared editorial entrance

Mark independent blocks with `data-motion="reveal"`. On desktop, `data-motion-from="left"` starts at −56 px horizontally, `right` starts at +56 px, and `up` or an unspecified direction starts 24 px lower. The effect lasts 560 ms, interpolating opacity from .15 to 1 with `cubic-bezier(.22, 1, .36, 1)`. At widths up to 767 px, duration is 480 ms and displacement is 24 px horizontally or 16 px vertically. `data-motion-delay` is bounded to 0–120 ms.

A block plays once at its first viewport intersection with `threshold: 0`. Initially visible and already passed targets remain static, including near the restored scroll position after hydration. The server HTML stays fully visible while the observer waits.

Service rows and FAQs alternate directions. ContentSections brings headings and body copy from opposite sides. Education and contact columns enter from either side, asides from the right and related links from below. Footer navigation groups enter from the left, below and right. The address copy beside the map moves while the map and marker stay stationary. Hero content and portraits are excluded.

### DoctorIntro

`.intro-copy` enters from the left under the shared rules, both on the homepage and in compact introductions elsewhere. The portrait stays still. The whole section and its paragraphs avoid additional nested effects. Without JavaScript or with reduced motion, the copy uses its final position and full visibility.

### VisitSteps

Introductory copy enters from the left. The `data-motion="visit-steps"` group enters from the right. Only the direct text `div` children of the first three `li` elements animate. List items and numbers stay static. Each entrance normally takes 560 ms on desktop or 480 ms on mobile with opacity .15 to 1. Direction comes from the group unless the text element specifies it.

Desktop delays are 0, 80 and 160 ms, completing in 720 ms with no additional delay. Mobile delays are 0, 40 and 80 ms, completing in 560 ms. An additional delay is capped at 120 ms. The controller can shorten effects to keep the group within 800 ms from its start. `fill: backwards` holds the initial frame during the delay. Finished effects leave no forward fill or inline styles.

### ContactPanel

Contact headings and copy enter from either side under the shared rules. Content is fully visible before JavaScript loads and while waiting to enter. Focus settles an effect immediately, subject to the pointer handling below. Links use 160 ms feedback without shifting the telephone number. Actual address copy shows a confirmation immediately in a reserved area and fades it in over 150 ms in either layout. Reduced motion skips the fade. The `aria-live` message is announced once. The local map and its address marker remain static without fade, zoom or pan.

### InquiryForm and appointment dialog

The desktop dialog opens with a 180 ms `ease-out` fade and 6 px of vertical movement. Mobile and devices without hover open the dialog and change form content immediately. Closing calls `dialog.close()` and restores focus right away.

The form includes contact fields, an optional reason and explicit actions. Desktop draft preview and verified copy status fade in over up to 150 ms. Reserved status space avoids layout movement. The standalone InquiryForm links errors to its fields. Errors receive immediate focus without shaking. Show genuine pending states and skip artificial wait times. `mailto:` opens a draft and the call action opens the telephone app. Avoid simulated delivery, booking confirmation, timers, patient counts and confetti. Reduced motion changes all form states immediately.

### Family photograph and cookies

The family section uses the real Dentiko interior from the official gallery. The figure enters from the left and the text from the right under the shared rules. The photograph and caption move as one unit. The 8:5 crop measures up to 480×300 px on desktop. The children's hero uses the same image to the right of the copy from 1000 px and in the shared column below that width. It loads eagerly, stays static and appears once. Source P03 in `docs/sources.md` records the source and reuse approval status.

Cookie consent and settings use immediate accept, reject and withdrawal actions. Opening settings does not grant consent. Display the actual saved state without a decorative entrance or delay.

## Parameters and tokens

| Token | Value | Use |
| --- | --- | --- |
| `--motion-feedback` | 160 ms | Hover and FAQ indicator |
| `--motion-panel` | 180 ms | Menu and dialog entrance, theme colours |
| `--motion-status` | 150 ms | Status feedback |
| `--motion-reveal` | 560 ms | Desktop editorial entrance |
| `--motion-reveal-mobile` | 480 ms | Mobile editorial entrance |
| `--motion-stagger` | 80 ms | Desktop group step, 40 ms on mobile |
| `--motion-distance` | 56 px | Desktop horizontal displacement |
| `--motion-distance-mobile` | 24 px | Mobile horizontal displacement |
| `--motion-ease-out` | `cubic-bezier(.22, 1, .36, 1)` | Entrance and settling |
| `--motion-ease-state` | `cubic-bezier(.2, 0, 0, 1)` | Colour and short feedback |

Vertical displacement is capped at 24 px on desktop and 16 px on mobile. Individual delay is 0–120 ms and the group budget is 800 ms including delays. Avoid springs, overshoot and `transition: all`.

This shortened example illustrates the CSS in `src/styles/motion.css`. The popover and appointment dialog have component styles.

```css
:root {
  --motion-feedback: 160ms;
  --motion-ease-state: cubic-bezier(0.2, 0, 0, 1);
}
.text-link {
  transition:
    background-color var(--motion-feedback) var(--motion-ease-state),
    color var(--motion-feedback) var(--motion-ease-state),
    border-color var(--motion-feedback) var(--motion-ease-state);
}
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation: none !important;
    transition: none !important;
  }
}
```

## Accessibility and performance

CSS handles interface feedback. `EditorialMotion` mounts once in the locale layout and uses one IntersectionObserver and Web Animations API for individual targets and visit-step text groups. It cleans up and registers new targets when the pathname changes. Content is visible by default. The debugging `data-motion-state` attribute reports `pending`, `playing`, `played` or `static` without affecting visibility. A WeakSet tracks elements in memory and prevents replay.

Web Animations API entrances use only transforms and opacity, with backwards fill for delayed targets. Entrances leave layout, image sizes and margins intact. FAQ is the only height transition and uses CSS Grid. There are no permanent scroll handlers, per-frame measurements or broad `will-change` selectors.

Enabling reduced motion cancels active Web Animations API effects and settles pending targets. CSS effects stop through the media query. Disabling reduced motion does not replay consumed effects. Resize cancels running effects and leaves targets that become visible static. Focus settles a pending or active target, and already focused targets are skipped when registering. During a pointer press the running effect pauses in place so the target stays under the pointer until native click targeting. Outside a pointer press, keyboard and programmatic focus settle the effect immediately.

Unmount disconnects the observer, removes listeners and cancels active effects. Keyboard access, Escape, focus return, links and `aria-live` work independently of `animationend`. Closed dialogs are excluded from tab order, and text communicates errors and state.

## Implementation

1. Tokens live in `src/styles/tokens.css` and shared rules in `src/styles/motion.css`, imported after `globals.css` in the locale layout. `layout.tsx`, `interactive.tsx` and `sections.tsx` retain semantic server content and existing actions. `src/components/faq.css` contains the bidirectional 280 ms FAQ transition and reduced-motion override.
2. `src/components/motion/ThemeMotion.tsx` observes the palette. `src/components/consent/consent.css` handles the popover and immediate cookie consent settings. ConsentController retains consent and persistence. Form and appointment feedback is defined in `src/components/forms` and `src/components/appointment`. Draft preparation is independent of the server transport.
3. `EditorialMotion.tsx` and `editorial-motion.ts` implement the shared entrance. Targets are in `sections.tsx`, `interactive.tsx`, `footer.tsx` and the page template. Visit-step effects apply to text only.
4. The secondary smiles and Hello illustration were removed. The family photograph uses the shared figure entrance, and the hero, portraits, supplied S mark and map stay static.
5. `tests/unit/editorial-motion.test.ts` checks the initial viewport skip, group budget, no replay, static numbers, mobile parameters, reduced motion, focus, resize and cleanup. Six targeted tests, scoped lint and TypeScript passed during controller implementation. Browser verification is complete and recorded in `docs/qa-report.md`.

The owner approved publication after local verification. The updated Sites preview and deployment evidence are recorded in `docs/qa-report.md`.

## Acceptance criteria

- Check BG, RU, EN and FR at 320, 375, 390, 768, 1024 and 1440 px. Long French labels fit and dialogs and forms remain accessible with a screen keyboard.
- Check both palettes, System under both OS settings and the remembered explicit choice. Verify first paint and original portrait colours.
- Read the main pages, contacts and FAQ without JavaScript. Verify reduced motion skips decorative movement, staggering and delays.
- Verify Tab, Shift+Tab, Enter, Escape, visible focus, focus return, closed panel exclusion and single status announcements during transitions.
- Keep the hero and primary action immediately visible, images free of additional layout shifts and scrolling native. Repeat viewport entry does not replay a target, and the group stays within 800 ms.
- Verify `mailto:` prepares a draft and the demo form does not imply delivery, confirmed booking or a response time.
- Run lint, type checking, the build and targeted browser checks. Compare three equally configured mobile Lighthouse runs for the homepage, a service page and contacts before and after. Record measurements and observations in the QA report.
