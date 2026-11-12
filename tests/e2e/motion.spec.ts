import { expect, test, type Locator, type Page } from "@playwright/test";
import { locales, routes } from "../../src/content/routes";
import { consentCopy } from "../../src/components/consent/translations";
import { getMessages } from "./helpers";

type MotionSample = {
  target: string;
  duration: number;
  delay: number;
  properties: string[];
  maxX: number;
  maxY: number;
  minOpacity: number;
  cancelled: boolean;
  finished: boolean;
  element: string;
  index: number;
};
type MotionAudit = {
  calls: MotionSample[];
  cls: number;
  clsSupported: boolean;
  copied: number;
  announcements: number;
  entries: {
    name: string;
    duration: number;
    target: string;
    focused: boolean;
  }[];
  palette: { property: string; duration: number; properties: string[] }[];
  paletteCancelled: number;
};
declare global {
  interface Window {
    __motionAudit?: MotionAudit;
  }
}

async function installAudit(page: Page) {
  await page.addInitScript(() => {
    const audit: MotionAudit = {
      calls: [],
      cls: 0,
      clsSupported:
        PerformanceObserver.supportedEntryTypes.includes("layout-shift"),
      copied: 0,
      announcements: 0,
      entries: [],
      palette: [],
      paletteCancelled: 0,
    };
    window.__motionAudit = audit;
    // Read actual native animations when the public metadata changes. Native
    // animate(), CSS and animation timing remain untouched by the test.
    const seen = new WeakSet<Animation>();
    const observeAnimation = (animation: Animation, target: Element) => {
      if (seen.has(animation)) return;
      seen.add(animation);
      const effect = animation.effect as KeyframeEffect;
      const timing = effect.getTiming();
      const frames = effect.getKeyframes();
      const translations = frames.map((frame) => {
        const matrix = new DOMMatrix(String(frame.transform || "none"));
        return { x: Math.abs(matrix.m41), y: Math.abs(matrix.m42) };
      });
      const record: MotionSample = {
        target: target.getAttribute("data-motion")!,
        duration: Number(timing.duration),
        delay: timing.delay || 0,
        properties: [...new Set(frames.flatMap((frame) => Object.keys(frame)))],
        maxX: Math.max(0, ...translations.map((value) => value.x)),
        maxY: Math.max(0, ...translations.map((value) => value.y)),
        minOpacity: Math.min(
          1,
          ...frames.map((frame) => Number(frame.opacity ?? 1)),
        ),
        cancelled: false,
        finished: false,
        element: (effect.target as Element | null)?.tagName || "",
        index: Array.from(document.querySelectorAll("[data-motion]")).indexOf(
          target,
        ),
      };
      audit.calls.push(record);
      void animation.finished.then(
        () => {
          record.finished = true;
        },
        () => {
          record.cancelled = true;
        },
      );
    };
    new MutationObserver((records) => {
      for (const record of records) {
        const target = record.target as Element;
        if (target.getAttribute("data-motion-state") !== "playing") continue;
        for (const animation of target.getAnimations({ subtree: true }))
          observeAnimation(animation, target);
      }
    }).observe(document, {
      attributes: true,
      subtree: true,
      attributeFilter: ["data-motion-state"],
    });
    document.addEventListener("animationstart", (event) => {
      const element = event.target as Element;
      const duration = getComputedStyle(element)
        .animationDuration.split(",")[0]
        .trim();
      audit.entries.push({
        name: event.animationName,
        duration:
          Number.parseFloat(duration) * (duration.endsWith("ms") ? 1 : 1000),
        target: element.getAttribute("class") || "",
        focused: Boolean(
          document.activeElement && element.contains(document.activeElement),
        ),
      });
    });
    document.addEventListener("transitionrun", (event) => {
      if (event.target !== document.body) return;
      const animation = document.body
        .getAnimations()
        .find(
          (animation) =>
            "transitionProperty" in animation &&
            (animation as CSSTransition).transitionProperty ===
              event.propertyName,
        );
      const effect = animation?.effect as KeyframeEffect | undefined;
      audit.palette.push({
        property: event.propertyName,
        duration: Number(effect?.getTiming().duration),
        properties: effect
          ? [
              ...new Set(
                effect.getKeyframes().flatMap((frame) => Object.keys(frame)),
              ),
            ]
          : [],
      });
    });
    document.addEventListener("transitioncancel", (event) => {
      if (event.target === document.body) audit.paletteCancelled += 1;
    });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async () => {
          audit.copied += 1;
        },
      },
    });
    if (audit.clsSupported) {
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const shift = entry as PerformanceEntry & {
            value: number;
            hadRecentInput: boolean;
          };
          if (!shift.hadRecentInput) audit.cls += shift.value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    }
  });
}

async function animationSamples(locator: Locator, subtree = true) {
  return locator.evaluate(
    (element, includeChildren) =>
      element.getAnimations({ subtree: includeChildren }).map((animation) => {
        const effect = animation.effect as KeyframeEffect;
        const timing = effect.getTiming();
        return {
          duration: Number(timing.duration),
          delay: timing.delay || 0,
          properties: [
            ...new Set(
              effect.getKeyframes().flatMap((frame) => Object.keys(frame)),
            ),
          ],
        };
      }),
    subtree,
  );
}

function expectShortAnimations(
  samples: Awaited<ReturnType<typeof animationSamples>>,
  required = true,
) {
  if (required) expect(samples.length).toBeGreaterThan(0);
  for (const sample of samples) {
    expect(sample.duration).toBeGreaterThan(0);
    expect(sample.duration + sample.delay).toBeLessThanOrEqual(300);
    expect(
      sample.properties.filter((property) =>
        /^(width|height|margin|padding|top|left)/.test(property),
      ),
    ).toEqual([]);
  }
}

async function expectAssetsStatic(page: Page) {
  const assets = await page
    .locator("img, .locale-flag")
    .evaluateAll((elements) =>
      elements.map((element) => {
        const style = getComputedStyle(element);
        return {
          transform: style.transform,
          filter: style.filter,
          animation: style.animationName,
          running: element.getAnimations().length,
        };
      }),
    );
  expect(assets.length).toBeGreaterThan(0);
  for (const asset of assets) {
    expect(asset.transform).toBe("none");
    expect(asset.filter).toBe("none");
    expect(asset.animation).toBe("none");
    expect(asset.running).toBe(0);
  }
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await installAudit(page);
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`initial System ${colorScheme} has an immediately visible static hero`, async ({
    page,
    context,
  }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("/en");
    await expect(page.locator("html")).toHaveAttribute(
      "data-theme",
      colorScheme,
    );
    for (const selector of [
      ".hero h1",
      ".hero .hero-portrait",
      '.hero a[href="/en/appointment"]',
    ]) {
      const target = page.locator(selector).first();
      await expect(target).toBeVisible();
      expect(
        await target.evaluate((element) => ({
          opacity: getComputedStyle(element).opacity,
          transform: getComputedStyle(element).transform,
          animation: getComputedStyle(element).animationName,
        })),
      ).toEqual({ opacity: "1", transform: "none", animation: "none" });
    }
    expect(
      await page.locator("html").getAttribute("data-theme-changing"),
    ).toBeNull();
    expect(await context.cookies()).toEqual([]);
    await expectAssetsStatic(page);
  });
}

test("desktop service and language panels open semantically before their short entry effect and Escape restores focus", async ({
  page,
}) => {
  await page.goto("/en");
  for (const selector of [
    ".services-dropdown",
    ".about-dropdown",
    ".locale-switcher",
  ]) {
    const details = page.locator(`header ${selector}`);
    const summary = details.locator("summary");
    await summary.focus();
    const opened = await summary.evaluate((element) => {
      (element as HTMLElement).click();
      return (element.parentElement as HTMLDetailsElement).open;
    });
    expect(opened).toBe(true);
    const panel = details.locator(
      selector === ".locale-switcher"
        ? ".locale-options"
        : ".nav-dropdown-menu",
    );
    await expect(panel).toBeVisible();
    expectShortAnimations(await animationSamples(panel));
    await page.keyboard.press("Escape");
    expect(
      await details.evaluate((element) => (element as HTMLDetailsElement).open),
    ).toBe(false);
    await expect(summary).toBeFocused();
    expect(await animationSamples(panel)).toEqual([]);
  }
});

for (const locale of locales) {
  for (const width of [320, 390]) {
    test(`opening and closing mobile controls never delay focus or content in ${locale} at ${width}px`, async ({
      page,
      browserName,
    }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`/${locale}`);
      const copy = getMessages(locale);
      const trigger = page.getByRole("button", {
        name: copy.menu,
        exact: true,
      });
      const menu = page.locator(".mobile-dialog");
      const samples = await trigger.evaluate((element) => {
        (element as HTMLElement).click();
        const dialog = document.querySelector(".mobile-dialog")!;
        return dialog.getAnimations().map((animation) => {
          const effect = animation.effect as KeyframeEffect;
          const timing = effect.getTiming();
          return {
            duration: Number(timing.duration),
            delay: timing.delay || 0,
            properties: [
              ...new Set(
                effect.getKeyframes().flatMap((frame) => Object.keys(frame)),
              ),
            ],
          };
        });
      });
      expect(
        await menu.evaluate((element) => (element as HTMLDialogElement).open),
      ).toBe(true);
      expect(
        await page.evaluate(
          () => document.activeElement?.closest(".mobile-dialog") !== null,
        ),
      ).toBe(true);
      expectShortAnimations(samples);
      await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
      expect(
        await page.evaluate(() =>
          Boolean(document.activeElement?.closest(".mobile-dialog")),
        ),
      ).toBe(true);
      await page.keyboard.press("Escape");
      expect(
        await menu.evaluate((element) => (element as HTMLDialogElement).open),
      ).toBe(false);
      expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
      await expect(trigger).toBeFocused();
      const appointment = page
        .locator(`.hero a[href="/${locale}/appointment"]`)
        .first();
      await appointment.click();
      const dialog = page.locator(".appointment-dialog");
      await expect(dialog).toBeVisible();
      expect(
        await dialog.evaluate((element) => (element as HTMLDialogElement).open),
      ).toBe(true);
      expect(
        await page.evaluate(() =>
          Boolean(document.activeElement?.closest(".appointment-dialog")),
        ),
      ).toBe(true);
      expectShortAnimations(await animationSamples(dialog), false);
      await page.keyboard.press("Tab");
      expect(
        await page.evaluate(() =>
          Boolean(document.activeElement?.closest(".appointment-dialog")),
        ),
      ).toBe(true);
      await page.keyboard.press("Escape");
      expect(
        await dialog.evaluate((element) => (element as HTMLDialogElement).open),
      ).toBe(false);
      expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
      expect(
        await page.locator("html").getAttribute("data-appointment-open"),
      ).toBeNull();
      await expect(appointment).toBeFocused();
      await page.keyboard.press("Tab");
      expect(
        await page.evaluate(() =>
          Boolean(document.activeElement?.closest("dialog:not([open])")),
        ),
      ).toBe(false);
      const question = page.locator(".faq-question").first();
      await question.scrollIntoViewIfNeeded();
      const state = await question.evaluate(async (element) => {
        (element as HTMLElement).click();
        await Promise.resolve();
        const answer = document.getElementById(
          element.getAttribute("aria-controls")!,
        );
        return {
          expanded: element.getAttribute("aria-expanded"),
          answerHidden: answer?.hidden,
          text: answer?.textContent?.trim(),
        };
      });
      expect(state.expanded).toBe("true");
      expect(state.answerHidden).toBe(false);
      expect(state.text?.length).toBeGreaterThan(0);
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        ),
      ).toBeLessThanOrEqual(1);
    });
  }
}

test("FAQ height eases both ways while semantics, rapid toggles and reduced motion stay immediate", async ({
  page,
}) => {
  await page.goto("/en/faq");
  const question = page.locator(".faq-question").first();
  await question.scrollIntoViewIfNeeded();
  const id = await question.getAttribute("aria-controls");
  const answer = page.locator(`[id="${id}"]`);
  await expect(answer).toHaveAttribute("data-faq-enhanced", "true");
  const opened = await question.evaluate(async (element) => {
    (element as HTMLElement).click();
    await Promise.resolve();
    const region = document.getElementById(
      element.getAttribute("aria-controls")!,
    )!;
    return {
      expanded: element.getAttribute("aria-expanded"),
      hidden: region.hidden,
      ariaHidden: region.getAttribute("aria-hidden"),
      inert: region.inert,
      duration: getComputedStyle(region).transitionDuration,
      property: getComputedStyle(region).transitionProperty,
      iconDuration: getComputedStyle(element.querySelector("svg")!)
        .transitionDuration,
    };
  });
  expect(opened).toMatchObject({
    expanded: "true",
    hidden: false,
    ariaHidden: "false",
    inert: false,
  });
  expect(opened.duration).toContain("0.28s");
  expect(opened.property).toBe("grid-template-rows");
  expect(opened.iconDuration).toContain("0.16s");
  const opening = await answer.evaluate(async (element) => {
    const frames = [element.getBoundingClientRect().height];
    for (let index = 0; index < 4; index += 1) {
      await new Promise(requestAnimationFrame);
      frames.push(element.getBoundingClientRect().height);
    }
    await Promise.all(
      element
        .getAnimations()
        .map((animation) => animation.finished.catch(() => {})),
    );
    return { frames, final: element.getBoundingClientRect().height };
  });
  expect(opening.final).toBeGreaterThan(0);
  expect(
    opening.frames.some((height) => height > 0 && height < opening.final - 0.5),
  ).toBe(true);
  const link = answer.locator("a").first();
  const hasLink = (await link.count()) > 0;
  if (hasLink) await link.focus();
  const closed = await question.evaluate(async (element) => {
    (element as HTMLElement).click();
    await Promise.resolve();
    const region = document.getElementById(
      element.getAttribute("aria-controls")!,
    )!;
    return {
      expanded: element.getAttribute("aria-expanded"),
      ariaHidden: region.getAttribute("aria-hidden"),
      inert: region.inert,
      focused: document.activeElement === element,
      height: region.getBoundingClientRect().height,
    };
  });
  expect(closed).toMatchObject({
    expanded: "false",
    ariaHidden: "true",
    inert: true,
  });
  if (hasLink) expect(closed.focused).toBe(true);
  expect(closed.height).toBeGreaterThan(0);
  await page.keyboard.press("Tab");
  expect(
    await page.evaluate(() =>
      Boolean(
        document.activeElement?.closest('.faq-answer[aria-hidden="true"]'),
      ),
    ),
  ).toBe(false);
  await answer.evaluate(async (element) => {
    await Promise.all(
      element
        .getAnimations()
        .map((animation) => animation.finished.catch(() => {})),
    );
  });
  expect(
    await answer.evaluate((element) => element.getBoundingClientRect().height),
  ).toBeLessThanOrEqual(0.5);
  await question.evaluate(async (element) => {
    for (let index = 0; index < 3; index += 1) {
      (element as HTMLElement).click();
      await Promise.resolve();
      await new Promise(requestAnimationFrame);
    }
  });
  await expect(question).toHaveAttribute("aria-expanded", "true");
  await answer.evaluate(async (element) => {
    await Promise.all(
      element
        .getAnimations()
        .map((animation) => animation.finished.catch(() => {})),
    );
  });
  expect((await answer.boundingBox())!.height).toBeGreaterThan(0);
  await expect(answer).toHaveAttribute("aria-hidden", "false");
  const started = page.evaluate(
    (regionId) =>
      new Promise<void>((resolve) => {
        const listener = (event: TransitionEvent) => {
          if ((event.target as Element).id !== regionId) return;
          document.removeEventListener("transitionrun", listener);
          resolve();
        };
        document.addEventListener("transitionrun", listener);
      }),
    id,
  );
  await question.click();
  await started;
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await animationSamples(answer, false)).toEqual([]);
  expect(
    await answer.evaluate((element) => element.getBoundingClientRect().height),
  ).toBeLessThanOrEqual(0.5);
  await expect(answer).toHaveAttribute("inert", "");
});

test("desktop appointment entry does not postpone focus, Tab, Escape or body unlock", async ({
  page,
}) => {
  await page.goto("/en");
  const trigger = page.locator(
    "header.site-header a.header-appointment:visible",
  );
  await trigger.click();
  const dialog = page.locator(".appointment-dialog");
  expect(
    await dialog.evaluate((element) => (element as HTMLDialogElement).open),
  ).toBe(true);
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          window.__motionAudit!.entries.filter(
            (entry) => entry.name === "appointment-panel-enter",
          ).length,
      ),
    )
    .toBe(1);
  const entry = await page.evaluate(() =>
    window.__motionAudit!.entries.find(
      (entry) => entry.name === "appointment-panel-enter",
    )!,
  );
  expect(entry.duration).toBe(180);
  expect(entry.focused).toBe(true);
  expectShortAnimations(await animationSamples(dialog), false);
  expect(
    await page.evaluate(() =>
      Boolean(document.activeElement?.closest(".appointment-dialog")),
    ),
  ).toBe(true);
  await page.keyboard.press("Tab");
  expect(
    await page.evaluate(() =>
      Boolean(document.activeElement?.closest(".appointment-dialog")),
    ),
  ).toBe(true);
  await page.keyboard.press("Escape");
  expect(
    await dialog.evaluate((element) => (element as HTMLDialogElement).open),
  ).toBe(false);
  expect(await animationSamples(dialog)).toEqual([]);
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
  await expect(trigger).toBeFocused();
});

test("copy confirmation announces once in reserved space without moving adjacent content", async ({
  page,
}) => {
  for (const locale of ["en", "fr"] as const) {
    await page.setViewportSize({
      width: locale === "fr" ? 320 : 1440,
      height: 900,
    });
    await page.goto(`/${locale}/contact`);
    await page.evaluate(() => document.fonts.ready);
    const button = page.getByRole("button", {
      name: getMessages(locale).copyAddress,
      exact: true,
    });
    await button.scrollIntoViewIfNeeded();
    const before = await button.evaluate((element) => {
      const status =
        element.parentElement!.querySelector<HTMLElement>("[aria-live]")!;
      const data = {
        height: status.getBoundingClientRect().height,
        parent: element.parentElement!.getBoundingClientRect().height,
      };
      new MutationObserver(() => {
        window.__motionAudit!.announcements += 1;
      }).observe(status, {
        childList: true,
        characterData: true,
        subtree: true,
      });
      return data;
    });
    expect(before.height).toBeGreaterThan(0);
    await button.click();
    const status = button.locator("..").locator("[aria-live]");
    await expect(status).toHaveText(getMessages(locale).copied);
    expect(await page.evaluate(() => window.__motionAudit!.announcements)).toBe(
      1,
    );
    const after = await button.evaluate((element) => ({
      height: element
        .parentElement!.querySelector<HTMLElement>("[aria-live]")!
        .getBoundingClientRect().height,
      parent: element.parentElement!.getBoundingClientRect().height,
    }));
    expect(after.height).toBeCloseTo(before.height, 1);
    expect(after.parent).toBeCloseTo(before.parent, 1);
    expectShortAnimations(await animationSamples(status), false);
  }
});

test("a real theme change transitions colors for180ms without moving or filtering images", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/en");
  await page.evaluate(() => document.fonts.ready);
  const portrait = page.locator(".hero-portrait img").first();
  const before = await portrait.boundingBox();
  const trigger = page
    .locator("header .header-theme")
    .getByRole("button", { name: consentCopy.en.theme, exact: true });
  await trigger.click();
  await expect
    .poll(() =>
      page.evaluate(() =>
        window.__motionAudit!.entries.some((entry) =>
          entry.target.includes("theme-popover"),
        ),
      ),
    )
    .toBe(true);
  const popoverEntry = await page.evaluate(() =>
    window.__motionAudit!.entries.find((entry) =>
      entry.target.includes("theme-popover"),
    )!,
  );
  expect(popoverEntry.duration).toBe(160);
  expectShortAnimations(
    await animationSamples(page.locator(".theme-popover:visible")),
    false,
  );
  await page
    .getByRole("menuitemradio", { name: consentCopy.en.dark, exact: true })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect
    .poll(() => page.evaluate(() => window.__motionAudit!.palette.length))
    .toBeGreaterThan(0);
  const colors = await page.evaluate(() => window.__motionAudit!.palette);
  for (const sample of colors) {
    expect(sample.duration).toBe(180);
    expect(sample.property).toMatch(/color/i);
    const properties = sample.properties.filter(
      (property) =>
        !["offset", "computedOffset", "easing", "composite"].includes(property),
    );
    expect(properties.length).toBeGreaterThan(0);
    expect(properties.every((property) => /color/i.test(property))).toBe(true);
  }
  await expect(page.locator("html")).not.toHaveAttribute(
    "data-theme-changing",
    "true",
  );
  await trigger.click();
  await page
    .getByRole("menuitemradio", { name: consentCopy.en.system, exact: true })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator("html")).not.toHaveAttribute(
    "data-theme-changing",
    "true",
  );
  const cancelledBefore = await page.evaluate(
    () => window.__motionAudit!.paletteCancelled,
  );
  const started = page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const listener = (event: TransitionEvent) => {
          if (event.target !== document.body) return;
          document.removeEventListener("transitionrun", listener);
          resolve();
        };
        document.addEventListener("transitionrun", listener);
      }),
  );
  await page.emulateMedia({ colorScheme: "dark" });
  await started;
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect
    .poll(() => page.evaluate(() => window.__motionAudit!.paletteCancelled))
    .toBeGreaterThan(cancelledBefore);
  await expect(page.locator("html")).not.toHaveAttribute(
    "data-theme-changing",
    "true",
  );
  expect(await animationSamples(page.locator("body"), false)).toEqual([]);
  expect(await portrait.boundingBox()).toEqual(before);
  await expectAssetsStatic(page);
});

for (const width of [390, 1440]) {
  test(`horizontal section reveals and visit text animate once without hidden content or layout shift at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 700 });
    await page.goto("/en");
    await page.evaluate(() => document.fonts.ready);
    const pending = page
      .locator('[data-motion="reveal"][data-motion-state="pending"]')
      .first();
    await expect(pending).toHaveCount(1);
    const revealIndex = await pending.evaluate((element) =>
      Array.from(document.querySelectorAll('[data-motion="reveal"]')).indexOf(
        element,
      ),
    );
    const reveal = page.locator('[data-motion="reveal"]').nth(revealIndex);
    await expect(reveal).toHaveCount(1);
    const index = await reveal.evaluate((element) =>
      Array.from(document.querySelectorAll("[data-motion]")).indexOf(element),
    );
    const before = await reveal.evaluate((element) => ({
      opacity: getComputedStyle(element).opacity,
      transform: getComputedStyle(element).transform,
    }));
    expect(before).toEqual({ opacity: "1", transform: "none" });
    await reveal.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        page.evaluate(
          (targetIndex) =>
            window.__motionAudit!.calls.some(
              (call) => call.index === targetIndex && call.finished,
            ),
          index,
        ),
      )
      .toBe(true);
    const record = await page.evaluate(
      (targetIndex) =>
        window.__motionAudit!.calls.find((call) => call.index === targetIndex)!,
      index,
    );
    expect(record.duration).toBe(width === 390 ? 480 : 560);
    expect(record.duration + record.delay).toBeLessThanOrEqual(720);
    expect(Math.max(record.maxX, record.maxY)).toBeGreaterThanOrEqual(
      width === 390 ? 16 : 24,
    );
    expect(record.maxX).toBeLessThanOrEqual(width === 390 ? 24 : 56);
    expect(record.maxY).toBeLessThanOrEqual(width === 390 ? 16 : 24);
    expect(record.minOpacity).toBeCloseTo(0.15);
    const steps = page.locator('[data-motion="visit-steps"]');
    const stepsIndex = await steps.evaluate((element) =>
      Array.from(document.querySelectorAll("[data-motion]")).indexOf(element),
    );
    await steps.scrollIntoViewIfNeeded();
    await expect(steps).toHaveAttribute("data-motion-state", "played");
    const stepCalls = await page.evaluate(
      (targetIndex) =>
        window.__motionAudit!.calls.filter(
          (call) => call.index === targetIndex,
        ),
      stepsIndex,
    );
    expect(stepCalls).toHaveLength(3);
    expect(stepCalls.every((call) => call.element === "DIV")).toBe(true);
    expect(stepCalls.map((call) => call.delay)).toEqual(
      width === 390 ? [0, 40, 80] : [0, 80, 160],
    );
    expect(
      Math.max(...stepCalls.map((call) => call.duration + call.delay)),
    ).toBeLessThanOrEqual(720);
    for (const call of [record, ...stepCalls])
      expect(
        call.properties.filter((property) =>
          /width|height|margin|padding/.test(property),
        ),
      ).toEqual([]);
    const count = await page.evaluate(() => window.__motionAudit!.calls.length);
    await page.evaluate(() =>
      scrollTo({ top: 0, left: 0, behavior: "instant" }),
    );
    await steps.scrollIntoViewIfNeeded();
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    );
    expect(
      await page.evaluate(
        (targetIndex) =>
          window.__motionAudit!.calls.filter(
            (call) => call.index === targetIndex,
          ).length,
        index,
      ),
    ).toBe(1);
    expect(
      await page.evaluate(
        (targetIndex) =>
          window.__motionAudit!.calls.filter(
            (call) => call.index === targetIndex,
          ).length,
        stepsIndex,
      ),
    ).toBe(3);
    expect(
      await page.evaluate(() => window.__motionAudit!.calls.length),
    ).toBeGreaterThanOrEqual(count);
    const shift = await page.evaluate(() => ({
      supported: window.__motionAudit!.clsSupported,
      value: window.__motionAudit!.cls,
    }));
    test.info().annotations.push({
      type: "motion-layout-shift",
      description: JSON.stringify({ width, ...shift }),
    });
    if (shift.supported) expect(shift.value).toBeLessThanOrEqual(0.01);
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      ),
    ).toBeLessThanOrEqual(1);
    await expectAssetsStatic(page);
    for (const path of ["/en", "/en/children"]) {
      if (path !== "/en") await page.goto(path);
      const photograph = page.locator(".family-photo img");
      await expect(photograph).toBeVisible();
      const size = await photograph.boundingBox();
      expect(size!.width).toBeGreaterThan(100);
      expect(size!.width).toBeLessThanOrEqual(Math.min(480, width));
      expect(size!.height).toBeLessThanOrEqual(300);
    }
  });
}

test("native presses on revealed service and cookie controls keep their click targets", async ({
  page,
}) => {
  await page.goto("/en");
  const service = page.locator("a.service-row[data-motion]").first();
  await expect(service).toHaveAttribute("data-motion-state", "pending");
  const href = await service.getAttribute("href");
  await service.evaluate((element) =>
    element.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await expect(service).toHaveAttribute("data-motion-state", "playing");
  let box = await service.boundingBox();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  expect(
    await service.evaluate((element) =>
      element
        .getAnimations()
        .some(
          (animation) =>
            Number(animation.effect?.getTiming().duration) >= 480 &&
            animation.playState === "paused",
        ),
    ),
  ).toBe(true);
  await page.mouse.up();
  await expect(page).toHaveURL(new URL(href!, "http://localhost:3001").href);
  await page.goto("/en");
  const button = page.locator("footer [data-cookie-settings]");
  await expect(button).toBeEnabled();
  const group = page
    .locator('footer [data-motion="reveal"]')
    .filter({ has: page.locator("[data-cookie-settings]") });
  await expect(group).toHaveAttribute("data-motion-state", "pending");
  await button.evaluate((element) =>
    element.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await expect(group).toHaveAttribute("data-motion-state", "playing");
  box = await button.boundingBox();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  expect(
    await group.evaluate((element) =>
      element
        .getAnimations()
        .some(
          (animation) =>
            Number(animation.effect?.getTiming().duration) >= 480 &&
            animation.playState === "paused",
        ),
    ),
  ).toBe(true);
  await page.mouse.up();
  await expect(page.locator("#cc-main .pm")).toBeVisible();
});

test(`all${routes.length * locales.length} server routes expose progressive motion targets without the superseded smile animation`, async ({
  request,
}) => {
  for (const locale of locales)
    for (const route of routes) {
      const response = await request.get(`/${locale}${route.path}`);
      expect(response.status()).toBe(200);
      const html = await response.text();
      const main = html.match(/<main[^>]*>([\s\S]*?)<\/main>/)?.[1] || "";
      expect(main, `${locale}${route.path}`).toContain('data-motion="reveal"');
      expect(html).not.toContain('data-motion="smile"');
    }
});

test("keyboard focus cancels a pending section reveal instead of hiding or delaying its link", async ({
  page,
}) => {
  await page.goto("/en");
  const candidate = page
    .locator('[data-motion="reveal"][data-motion-state="pending"]')
    .filter({ has: page.locator("a") })
    .first();
  await expect(candidate).toHaveCount(1);
  const index = await candidate.evaluate((element) =>
    Array.from(document.querySelectorAll('[data-motion="reveal"]')).indexOf(
      element,
    ),
  );
  const target = page.locator('[data-motion="reveal"]').nth(index);
  const link = target.locator("a").first();
  await link.focus();
  await expect(link).toBeFocused();
  await expect(target).toHaveAttribute("data-motion-state", "static");
  expect(await animationSamples(target, false)).toEqual([]);
  expect(
    await target.evaluate((element) => ({
      opacity: getComputedStyle(element).opacity,
      transform: getComputedStyle(element).transform,
    })),
  ).toEqual({ opacity: "1", transform: "none" });
});

test("reduced motion makes panels, FAQ and editorial content immediately static", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await page.locator("header .locale-switcher summary").click();
  expect(
    await animationSamples(page.locator("header .locale-options")),
  ).toEqual([]);
  await page.keyboard.press("Escape");
  for (const kind of ["reveal", "visit-steps"]) {
    const target = page.locator(`[data-motion="${kind}"]`).first();
    if (!(await target.count())) continue;
    await target.scrollIntoViewIfNeeded();
    await expect(target).toHaveAttribute("data-motion-state", "static");
    expect(await animationSamples(target)).toEqual([]);
    expect(
      await target.evaluate((element) => ({
        opacity: getComputedStyle(element).opacity,
        transform: getComputedStyle(element).transform,
      })),
    ).toEqual({ opacity: "1", transform: "none" });
  }
  expect(await page.evaluate(() => window.__motionAudit!.calls)).toEqual([]);
  const question = page.locator(".faq-question").first();
  await question.click();
  await expect(question).toHaveAttribute("aria-expanded", "true");
  expect(await animationSamples(question.locator("svg"))).toEqual([]);
  await page.locator('.hero a[href="/en/appointment"]').first().click();
  await expect(page.locator(".appointment-dialog")).toBeVisible();
  expect(await animationSamples(page.locator(".appointment-dialog"))).toEqual(
    [],
  );
  await page.keyboard.press("Escape");
});

test("turning reduced motion on during an editorial reveal cancels movement and leaves readable content", async ({
  page,
}) => {
  await page.goto("/en");
  const candidate = page
    .locator('[data-motion="reveal"][data-motion-state="pending"]')
    .first();
  await expect(candidate).toHaveCount(1);
  const index = await candidate.evaluate((element) =>
    Array.from(document.querySelectorAll('[data-motion="reveal"]')).indexOf(
      element,
    ),
  );
  const intro = page.locator('[data-motion="reveal"]').nth(index);
  await intro.evaluate((element) =>
    element.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await page.waitForFunction(
    () =>
      document
        .querySelector('[data-motion="reveal"][data-motion-state="playing"]')
        ?.getAnimations()
        .some((animation) => animation.playState === "running"),
    undefined,
    { timeout: 1500, polling: "raf" },
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(intro).toHaveAttribute("data-motion-state", "static");
  expect(await animationSamples(intro)).toEqual([]);
  expect(
    await intro.evaluate((element) => ({
      opacity: getComputedStyle(element).opacity,
      transform: getComputedStyle(element).transform,
    })),
  ).toEqual({ opacity: "1", transform: "none" });
  expect(
    await page.evaluate(() =>
      window.__motionAudit!.calls.some(
        (call) => call.target === "reveal" && call.cancelled,
      ),
    ),
  ).toBe(true);
});

for (const locale of locales) {
  test(`server-rendered hero, FAQ and contacts remain visible without JavaScript in ${locale}`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      baseURL: "http://localhost:3001",
      viewport: { width: 390, height: 844 },
    });
    try {
      const page = await context.newPage();
      await page.goto(`/${locale}`);
      await expect(page.locator(".hero h1")).toBeVisible();
      await expect(page.locator(".hero-portrait img").first()).toBeVisible();
      await expect(
        page.locator(`.hero a[href="/${locale}/appointment"]`).first(),
      ).toBeVisible();
      await expect(
        page.locator('[data-motion="reveal"]').first(),
      ).toBeVisible();
      await page.goto(`/${locale}/faq`);
      await expect(page.locator(".faq-answer").first()).toBeVisible();
      await page.goto(`/${locale}/contact`);
      await expect(
        page.locator('a[href="tel:+359898580098"]:visible').first(),
      ).toBeVisible();
      await expect(page.locator(".clinic-map")).toBeVisible();
    } finally {
      await context.close();
    }
  });
}
