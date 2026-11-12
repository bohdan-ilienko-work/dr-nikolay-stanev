const SELECTOR = '[data-motion="reveal"], [data-motion="visit-steps"]';

// Element identity survives layout re-renders without storing visitor data.
const consumed = new WeakSet<Element>();
type BrowserWindow = Window & typeof globalThis;

function tokenNumber(
  style: CSSStyleDeclaration,
  name: string,
  fallback: number,
  maximum: number,
  duration = false,
) {
  const value = style.getPropertyValue(name).trim();
  const match = value.match(
    duration ? /^(\d+(?:\.\d+)?)(ms|s)$/ : /^(\d+(?:\.\d+)?)px$/,
  );
  if (!match) return fallback;
  const number = Number(match[1]) * (duration && match[2] === "s" ? 1000 : 1);
  return number > 0 ? Math.min(number, maximum) : fallback;
}

/** Enhance existing, fully visible server HTML; never changes layout or focus. */
export function startEditorialMotion(root: Document, view: BrowserWindow) {
  const targets = Array.from(root.querySelectorAll<Element>(SELECTOR));
  const reduced = view.matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = view.matchMedia("(max-width: 767px)");
  const pending = new Set<Element>();
  const running = new Map<Element, Animation[]>();
  const pressed = new Set<Element>();
  let activePointer: number | null = null;
  let releaseFrame: number | undefined;
  let alive = true;

  const markStatic = (target: Element, consume = true) => {
    if (consume) consumed.add(target);
    target.setAttribute("data-motion-state", "static");
  };
  const cancelGroup = (target: Element) => {
    const animations = running.get(target);
    running.delete(target);
    pressed.delete(target);
    animations?.forEach((animation) => animation.cancel());
    markStatic(target);
  };
  const hasFocus = (target: Element) =>
    Boolean(root.activeElement && target.contains(root.activeElement));

  if (reduced.matches || typeof view.IntersectionObserver !== "function") {
    targets.forEach((target) => markStatic(target));
    return () => {};
  }

  const style = view.getComputedStyle(root.documentElement);
  const easing =
    style.getPropertyValue("--motion-ease-out").trim() ||
    "cubic-bezier(.22, 1, .36, 1)";
  const desktopDuration = tokenNumber(style, "--motion-reveal", 560, 680, true);
  const mobileDuration = tokenNumber(
    style,
    "--motion-reveal-mobile",
    480,
    680,
    true,
  );
  const stagger = tokenNumber(style, "--motion-stagger", 80, 80, true);
  const desktopDistance = tokenNumber(style, "--motion-distance", 56, 56);
  const mobileDistance = tokenNumber(style, "--motion-distance-mobile", 24, 24);

  const play = (target: Element) => {
    pending.delete(target);
    observer.unobserve(target);
    consumed.add(target);
    if (reduced.matches || hasFocus(target)) {
      markStatic(target);
      return;
    }
    const isSteps = target.getAttribute("data-motion") === "visit-steps";
    const elements = isSteps
      ? Array.from(target.children)
          .slice(0, 3)
          // Step numbers and their list items remain completely static.
          .map((step) => step.querySelector(":scope > div"))
          .filter((element): element is Element => element !== null)
      : [target];
    if (
      !elements.length ||
      elements.some((element) => typeof element.animate !== "function")
    ) {
      markStatic(target);
      return;
    }
    const requestedDelay = Number(
      target.getAttribute("data-motion-delay") || 0,
    );
    const baseDelay = Number.isFinite(requestedDelay)
      ? Math.max(0, Math.min(requestedDelay, 120))
      : 0;
    const stepDelay = isSteps
      ? mobile.matches
        ? Math.min(stagger, 40)
        : stagger
      : 0;
    // Even custom token values cannot extend the complete group past 800ms.
    const duration = Math.min(
      mobile.matches ? mobileDuration : desktopDuration,
      800 - baseDelay - stepDelay * (elements.length - 1),
    );
    const distance = mobile.matches ? mobileDistance : desktopDistance;
    const animations: Animation[] = [];
    try {
      for (const [index, element] of elements.entries()) {
        const from =
          element.getAttribute("data-motion-from") ||
          target.getAttribute("data-motion-from") ||
          "up";
        const x = from === "left" ? -distance : from === "right" ? distance : 0;
        const y = x === 0 ? Math.min(distance, mobile.matches ? 16 : 24) : 0;
        animations.push(
          element.animate(
            [
              { opacity: 0.15, transform: `translate(${x}px, ${y}px)` },
              { opacity: 1, transform: "translate(0px, 0px)" },
            ],
            {
              duration,
              delay: baseDelay + index * stepDelay,
              easing,
              // Hold the initial frame during stagger only; no forward/persistent fill.
              fill: "backwards",
            },
          ),
        );
      }
    } catch {
      animations.forEach((animation) => {
        void animation.finished.catch(() => {});
        animation.cancel();
      });
      markStatic(target);
      return;
    }
    running.set(target, animations);
    target.setAttribute("data-motion-state", "playing");
    Promise.all(animations.map((animation) => animation.finished)).then(
      () => {
        if (!alive || running.get(target) !== animations) return;
        running.delete(target);
        target.setAttribute("data-motion-state", "played");
      },
      () => {
        if (alive && running.get(target) === animations) cancelGroup(target);
      },
    );
  };

  // One observer for all eligible blocks; no scroll listener or per-frame reads.
  const observer = new view.IntersectionObserver(
    (entries) => {
      if (!alive) return;
      for (const entry of entries) {
        if (entry.isIntersecting && pending.has(entry.target))
          play(entry.target);
      }
      if (!pending.size) observer.disconnect();
    },
    { threshold: 0 },
  );

  for (const target of targets) {
    if (consumed.has(target)) continue;
    const rect = target.getBoundingClientRect();
    // Already visible/passed content never moves after hydration or scroll restore.
    if (rect.top < view.innerHeight || rect.height <= 0 || hasFocus(target)) {
      markStatic(target);
      continue;
    }
    pending.add(target);
    target.setAttribute("data-motion-state", "pending");
    observer.observe(target);
  }
  if (!pending.size) observer.disconnect();

  const endPointer = () => {
    if (releaseFrame !== undefined) {
      view.cancelAnimationFrame(releaseFrame);
      releaseFrame = undefined;
    }
    activePointer = null;
    // A click has already acquired its target before capture listeners run.
    // Dropping the held pose here cannot move that target between down and up.
    Array.from(pressed).forEach(cancelGroup);
  };
  const pointerDown = (event: PointerEvent) => {
    if (event.button !== 0 || !event.isPrimary || !event.target) return;
    endPointer();
    activePointer = event.pointerId;
    for (const target of pending) {
      if (target.contains(event.target as Node)) {
        observer.unobserve(target);
        pending.delete(target);
        markStatic(target);
      }
    }
    for (const [target, animations] of running) {
      if (!target.contains(event.target as Node)) continue;
      animations.forEach((animation) => animation.pause());
      pressed.add(target);
    }
  };
  const pointerUp = (event: PointerEvent) => {
    if (event.pointerId !== activePointer) return;
    // Ordinary click follows pointerup in the same task; this is only the
    // fallback for a drag/release that produces no click.
    releaseFrame = view.requestAnimationFrame(() => {
      releaseFrame = undefined;
      endPointer();
    });
  };
  const pointerCancel = (event: PointerEvent) => {
    if (event.pointerId === activePointer) endPointer();
  };

  const reduceMotion = () => {
    if (!reduced.matches) return;
    endPointer();
    observer.disconnect();
    pending.forEach((target) => markStatic(target));
    pending.clear();
    Array.from(running.keys()).forEach(cancelGroup);
  };
  const changeViewport = () => {
    endPointer();
    Array.from(running.keys()).forEach(cancelGroup);
    for (const target of pending) {
      if (target.getBoundingClientRect().top < view.innerHeight) {
        observer.unobserve(target);
        pending.delete(target);
        markStatic(target);
      }
    }
  };
  const focusIn = (event: FocusEvent) => {
    if (!event.target) return;
    for (const target of pending) {
      if (target.contains(event.target as Node)) {
        observer.unobserve(target);
        pending.delete(target);
        markStatic(target);
      }
    }
    for (const target of Array.from(running.keys())) {
      if (
        target.contains(event.target as Node) &&
        !(activePointer !== null && pressed.has(target))
      )
        cancelGroup(target);
    }
  };
  reduced.addEventListener("change", reduceMotion);
  view.addEventListener("resize", changeViewport);
  root.addEventListener("focusin", focusIn);
  root.addEventListener("pointerdown", pointerDown, true);
  root.addEventListener("pointerup", pointerUp, true);
  root.addEventListener("pointercancel", pointerCancel, true);
  view.addEventListener("click", endPointer, true);
  view.addEventListener("keydown", endPointer, true);
  view.addEventListener("blur", endPointer);

  return () => {
    alive = false;
    endPointer();
    observer.disconnect();
    reduced.removeEventListener("change", reduceMotion);
    view.removeEventListener("resize", changeViewport);
    root.removeEventListener("focusin", focusIn);
    root.removeEventListener("pointerdown", pointerDown, true);
    root.removeEventListener("pointerup", pointerUp, true);
    root.removeEventListener("pointercancel", pointerCancel, true);
    view.removeEventListener("click", endPointer, true);
    view.removeEventListener("keydown", endPointer, true);
    view.removeEventListener("blur", endPointer);
    pending.forEach((target) => markStatic(target, false));
    pending.clear();
    Array.from(running.keys()).forEach(cancelGroup);
  };
}
