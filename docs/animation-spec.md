# Motion on Dr Nikolay Stanev's website

## Motion character

Use short, predictable transitions to orient visitors, clarify interface state and help them contact the doctor. The warm editorial design uses cream backgrounds, terracotta accents, warm graphite in dark mode, a genuine portrait and the supplied S mark.

This specification describes the next phase. Existing routes, content, consent settings and contact methods remain in place. The theme defaults to System. The existing preference mechanism remembers an explicit choice after explaining it to the visitor.

The hero, heading, portrait and appointment action are visible on first render. Keep the portrait and S mark stationary, without filters. Use native scrolling and avoid parallax, animated typing, bouncing teeth, glowing outlines, decorative gradients, autoplay and repeating effects.

## Priorities

- **P0, interface feedback.** Give the menus, language and theme controls, FAQ, contact actions, address copy and appointment dialog short feedback. Apply state, focus, errors and telephone links immediately.
- **P1, selective editorial entrances.** After P0 verification, reveal the introduction copy and a short group of first-visit steps on the homepage. Keep service detail pages static.
- **P2, optional brand accent.** Consider one subtle effect for a secondary smile mark on the children's page or in the footer after core flows pass. Keep it away from the hero, clinical notices and errors.

## Component behaviour

### SiteHeader and MobileMenu

Open on click or keyboard activation. The desktop panel fades in over 180 ms with `ease-out` and moves vertically up to 4 px. The mobile entrance may move vertically up to 6 px over the same duration. Play the entrance only when opening. Activate the dialog, background lock and initial focus immediately. Escape, the close button and navigation close the panel and return focus as appropriate. An optional exit fade is capped at 120 ms and may only play if it does not delay closing. Reduced motion removes the effects.

### LocaleSwitcher

Fade the menu in over 160 ms each time it opens, with up to 3 px vertical movement on desktop. Mobile uses only the fade. The label and selected state update right away, and links immediately go to the equivalent URL. SVG flags stay static. Escape and focus return work independently of the effect. Reduced motion opens the list immediately.

### ThemeSwitcher

An explicit Light, Dark or System selection or a change in the OS palette while in System may trigger a 180 ms `ease-state` transition for background, text and borders. Apply the initial colours before first paint. Photos, logo and layout stay static. Consent, server acknowledgement, local storage and error handling are independent of motion. Choosing a theme does not enable analytics. Reduced motion changes colours immediately.

### Buttons and AppointmentActions

Desktop hover changes colours over 160 ms with `ease-state`. The arrow may move up to 2 px with `ease-out` over 160 ms. Touch uses the pressed state. Focus rings, `tel:` and appointment navigation respond immediately. Reduced motion skips transition frames.

### FaqAccordion

Update the answer and `aria-expanded` immediately and rotate the indicator by 45° over 160 ms. Prefer instant height changes. A single measured transition of up to 180 ms can be considered if required, provided it does not measure per frame or clip long translations. Permit multiple open answers. Use the same behaviour at all widths, avoid auto-scrolling and expose answers in server HTML without JavaScript. Reduced motion updates the answer and indicator immediately.

### ServiceList

Use a 160 ms colour transition on hover or focus. The desktop arrow may move by up to 2 px. Keep the row and its content static and immediately visible at all widths. Reduced motion applies the state immediately with visible focus.

### DoctorIntro

Play one 240 ms `ease-out` entrance for the homepage introduction copy as it first enters the viewport. Use up to 8 px on desktop or 6 px on mobile, with an optional fade from .85 to 1. The portrait and compact introductions on service pages are static. Use the final position and visibility without JavaScript or with reduced motion.

### VisitSteps

Reveal the three steps as a group once on viewport entry. Desktop timing is 180 ms per item with delays of 0, 30 and 60 ms, completing in 240 ms. Move up to 6 px and fade from .85 to 1. Mobile shows all steps together with up to 4 px of movement. Keep step numbers stationary. Reduced motion skips the group effect.

### ContactPanel

Contacts are always accessible. Links use the 160 ms feedback, with the telephone number stationary. After copying the address, show confirmation immediately in a reserved area, with an optional 150 ms fade at all widths. Announce the status once through `aria-live`. The local SVG map and address marker remain static. Reduced motion skips the fade.

### InquiryForm and appointment dialog

Open the dialog with a fade and up to 6 px vertical movement over 180 ms using `ease-out`. Close and return focus immediately. Keep contact fields, the optional description and actions accessible. A form step or actual status can use up to a 150 ms fade without moving or delaying field access. Mobile and reduced motion update content immediately.

Link errors to their fields and focus them without a shake. Show real pending states without artificial delays. The `mailto:` action opens a draft in the visitor's email app. The call action opens the telephone app. Avoid simulated delivery, appointment confirmation, response timers, patient counts and confetti.

### Secondary smile and cookies

P2 allows one 240 ms `CheshireMark` entrance for an appropriate children's or footer block, with opacity .85 to 1 and up to 2 px of movement. Keep it static on mobile and under reduced motion. Leave the S mark static.

Cookie consent and settings use immediate actions for accept, reject and withdraw. Opening settings does not grant consent. Show the actual saved state without a decorative entrance or delay.

## Parameters and tokens

| Token | Value | Use |
| --- | --- | --- |
| `--motion-feedback` | 160 ms | Hover and FAQ indicator |
| `--motion-panel` | 180 ms | Menu and dialog entrance |
| `--motion-status` | 150 ms | Status feedback |
| `--motion-reveal` | 240 ms | Single text entrance |
| `--motion-stagger` | 30 ms | Group of three visit steps |
| `--motion-distance` | 8 px | Maximum desktop P1 displacement |
| `--motion-distance-mobile` | 6 px | General mobile maximum |
| `--motion-ease-out` | `cubic-bezier(.22, 1, .36, 1)` | Entrance and settling |
| `--motion-ease-state` | `cubic-bezier(.2, 0, 0, 1)` | Colour and short feedback |

Cap decorative effects at 300 ms including group delays. Avoid springs, overshoot and `transition: all`. Example of the proposed rules:

```css
:root {
  --motion-feedback: 160ms;
  --motion-ease-state: cubic-bezier(.2, 0, 0, 1);
}
.text-link {
  transition: color var(--motion-feedback) var(--motion-ease-state);
}
@media (prefers-reduced-motion: reduce) {
  .text-link {
    transition: none;
  }
}
```

## Accessibility and performance

Use CSS for feedback and a small IntersectionObserver, with Web Animations API if needed, for one-time entrances. Initial content is always visible. Prefer transforms and opacity. Keep image size, margins and layout static. Check FAQ height-change cost and use instant disclosure if it stutters. Avoid permanent scroll listeners or broad `will-change`.

Cancel active effects when reduced motion is enabled. Keyboard interaction, Escape, focus return and status announcements work independently of `animationend`. Closed dialogs are excluded from tab order. Make visible text carry error and state information, with one announcement per change.

## Implementation plan

1. Put P0 tokens in `src/styles/tokens.css` and common transitions in `src/app/globals.css`. Keep the server content and semantics in `layout.tsx`, `interactive.tsx` and `sections.tsx`.
2. Check theme behaviour in `ConsentController.tsx` and `consent.css`. Review `InquiryForm.tsx` and `forms.css`, and the appointment controller, composer and styles in `src/components/appointment`. Keep draft preparation independent of server delivery.
3. Add one shared P1 mechanism for DoctorIntro and VisitSteps on the homepage. Check no JavaScript, repeated viewport entry and reduced motion before broadening scope.
4. Evaluate the P2 smile in `src/components/ui.tsx` independently. Keep the supplied mark in `src/components/brand.tsx` static.
5. Add targeted browser and visual checks and record results in `docs/qa-report.md`. Each priority can be validated separately.

## Acceptance criteria

- Check all four locales at 320, 375, 390, 768, 1024 and 1440 px. Long French labels fit, and dialogs and forms remain accessible with a screen keyboard.
- Check both palettes, System under both OS settings and the remembered explicit choice. Verify the first paint and original portrait colours.
- Read the main pages, contacts and FAQ with JavaScript disabled. Verify reduced motion skips decorative movement, staggering and delays.
- Verify Tab, Shift+Tab, Enter, Escape, visible focus, focus return, closed panel exclusion and single status announcements.
- Keep the hero and primary action immediately visible, images free of additional layout shifts and scrolling native. Avoid replaying intrusive cascades when a page is reopened.
- Verify that `mailto:` prepares a draft and the demo form does not imply delivery, confirmed booking or a response time.
- Run lint, type checking, the build and targeted browser checks. Compare three equally configured mobile Lighthouse runs for the homepage, a service page and contacts before and after. Record measured results and manual observations.
