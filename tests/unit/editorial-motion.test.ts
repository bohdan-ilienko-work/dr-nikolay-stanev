import { describe, expect, it, vi } from "vitest";
import { startEditorialMotion } from "@/components/motion/editorial-motion";

class TestAnimation {
  pause = vi.fn();
  cancel = vi.fn(() => this.reject(new Error("cancelled")));
  finish!: () => void;
  reject!: (reason: Error) => void;
  finished = new Promise<void>((resolve, reject) => {
    this.finish = resolve;
    this.reject = reject;
  });
}
class TestElement {
  attributes = new Map<string, string>();
  style = {};
  children: TestElement[] = [];
  animations: TestAnimation[] = [];
  animate = vi.fn<
    (frames: Keyframe[], options: KeyframeAnimationOptions) => TestAnimation
  >(() => {
    const animation = new TestAnimation();
    this.animations.push(animation);
    return animation;
  });
  constructor(
    kind: string,
    public top = 1200,
  ) {
    this.attributes.set("data-motion", kind);
  }
  getAttribute(name: string) {
    return this.attributes.get(name) ?? null;
  }
  setAttribute(name: string, value: string) {
    this.attributes.set(name, value);
  }
  querySelector(selector: string) {
    return selector === ":scope > div"
      ? (this.children.find(
          (child) => child.getAttribute("data-motion") === "step-text",
        ) ?? null)
      : null;
  }
  contains(node: TestElement): boolean {
    return this === node || this.children.some((child) => child.contains(node));
  }
  getBoundingClientRect() {
    return { top: this.top, height: 200 };
  }
}
class TestMedia {
  listeners = new Set<() => void>();
  constructor(public matches = false) {}
  addEventListener(_type: string, callback: () => void) {
    this.listeners.add(callback);
  }
  removeEventListener(_type: string, callback: () => void) {
    this.listeners.delete(callback);
  }
  change(matches: boolean) {
    this.matches = matches;
    this.listeners.forEach((callback) => callback());
  }
}
function environment(
  targets: TestElement[],
  { mobile = false, reduced = false } = {},
) {
  const reduceMedia = new TestMedia(reduced);
  const mobileMedia = new TestMedia(mobile);
  const observers: TestObserver[] = [];
  const frames = new Map<number, FrameRequestCallback>();
  let frameId = 0;
  const documentListeners = new Map<
    string,
    (event: {
      target: TestElement;
      button?: number;
      isPrimary?: boolean;
      pointerId?: number;
    }) => void
  >();
  const windowListeners = new Map<string, () => void>();
  class TestObserver {
    observed = new Set<TestElement>();
    disconnect = vi.fn(() => this.observed.clear());
    constructor(
      public callback: IntersectionObserverCallback,
      public options: IntersectionObserverInit,
    ) {
      observers.push(this);
    }
    observe(target: TestElement) {
      this.observed.add(target);
    }
    unobserve(target: TestElement) {
      this.observed.delete(target);
    }
    enter(target: TestElement) {
      this.callback(
        [
          {
            isIntersecting: true,
            target,
          } as unknown as IntersectionObserverEntry,
        ],
        this as unknown as IntersectionObserver,
      );
    }
  }
  const root = {
    querySelectorAll: () => targets,
    documentElement: {},
    activeElement: null,
    addEventListener: (
      name: string,
      listener: (event: { target: TestElement }) => void,
    ) => documentListeners.set(name, listener),
    removeEventListener: (name: string) => documentListeners.delete(name),
  } as unknown as Document;
  const view = {
    innerHeight: 800,
    matchMedia: (query: string) =>
      query.includes("reduced-motion") ? reduceMedia : mobileMedia,
    getComputedStyle: () => ({ getPropertyValue: () => "" }),
    IntersectionObserver: TestObserver,
    addEventListener: (name: string, listener: () => void) =>
      windowListeners.set(name, listener),
    removeEventListener: (name: string) => windowListeners.delete(name),
    requestAnimationFrame: (callback: FrameRequestCallback) => {
      const id = ++frameId;
      frames.set(id, callback);
      return id;
    },
    cancelAnimationFrame: (id: number) => frames.delete(id),
  } as unknown as Window & typeof globalThis;
  return {
    root,
    view,
    observers,
    reduceMedia,
    mobileMedia,
    documentListeners,
    windowListeners,
    frames,
    flushFrames: () => {
      const callbacks = Array.from(frames.values());
      frames.clear();
      callbacks.forEach((callback) => callback(0));
    },
  };
}
function makeSteps() {
  const steps = new TestElement("visit-steps");
  steps.children = Array.from({ length: 3 }, () => {
    const step = new TestElement("step");
    step.children = [
      new TestElement("step-number"),
      new TestElement("step-text"),
    ];
    return step;
  });
  return steps;
}
const stepTexts = (steps: TestElement) =>
  steps.children.map((step) => step.children[1]);
const settle = async () => {
  await Promise.resolve();
  await Promise.resolve();
};

describe("editorial progressive motion", () => {
  it("leaves initial content static and plays directional step text once within the 800ms group budget", async () => {
    const visible = new TestElement("reveal", 100);
    const steps = makeSteps();
    steps.setAttribute("data-motion-from", "left");
    steps.setAttribute("data-motion-delay", "120");
    const env = environment([visible, steps]);
    const cleanup = startEditorialMotion(env.root, env.view);
    expect(visible.getAttribute("data-motion-state")).toBe("static");
    expect(visible.animate).not.toHaveBeenCalled();
    expect(steps.getAttribute("data-motion-state")).toBe("pending");
    expect(steps.style).toEqual({});
    expect(env.observers).toHaveLength(1);
    expect(env.observers[0].options.threshold).toBe(0);
    env.observers[0].enter(steps);
    for (const [index, child] of stepTexts(steps).entries()) {
      const [frames, options] = child.animate.mock.calls[0];
      expect(frames[0]).toEqual({
        opacity: 0.15,
        transform: "translate(-56px, 0px)",
      });
      expect(options.delay).toBe(120 + index * 80);
      expect(
        Number(options.duration) + Number(options.delay),
      ).toBeLessThanOrEqual(800);
      expect(options.fill).toBe("backwards");
      child.animations[0].finish();
    }
    for (const step of steps.children) {
      expect(step.animate).not.toHaveBeenCalled();
      expect(step.children[0].animate).not.toHaveBeenCalled();
    }
    await settle();
    expect(steps.getAttribute("data-motion-state")).toBe("played");
    env.observers[0].enter(steps);
    stepTexts(steps).forEach((child) =>
      expect(child.animate).toHaveBeenCalledOnce(),
    );
    cleanup();
    expect(env.reduceMedia.listeners.size).toBe(0);
    expect(env.windowListeners.size).toBe(0);
    expect(env.documentListeners.size).toBe(0);
  });

  it("uses smaller mobile directions, 480ms duration and 40ms step stagger", () => {
    const reveal = new TestElement("reveal");
    reveal.setAttribute("data-motion-from", "right");
    const steps = makeSteps();
    const env = environment([reveal, steps], { mobile: true });
    const cleanup = startEditorialMotion(env.root, env.view);
    env.observers[0].enter(reveal);
    env.observers[0].enter(steps);
    expect(reveal.animate.mock.calls[0][0][0].transform).toBe(
      "translate(24px, 0px)",
    );
    expect(reveal.animate.mock.calls[0][1].duration).toBe(480);
    for (const [index, child] of stepTexts(steps).entries()) {
      expect(child.animate.mock.calls[0][0][0].transform).toBe(
        "translate(0px, 16px)",
      );
      expect(child.animate.mock.calls[0][1].delay).toBe(index * 40);
    }
    cleanup();
  });

  it("cancels running effects and consumes pending effects when reduced motion changes", async () => {
    const running = new TestElement("reveal");
    const pending = new TestElement("reveal");
    const env = environment([running, pending]);
    const cleanup = startEditorialMotion(env.root, env.view);
    env.observers[0].enter(running);
    env.reduceMedia.change(true);
    expect(running.animations[0].cancel).toHaveBeenCalledOnce();
    for (const target of [running, pending]) {
      expect(target.getAttribute("data-motion-state")).toBe("static");
      expect(target.style).toEqual({});
    }
    await settle();
    env.reduceMedia.change(false);
    env.observers[0].enter(pending);
    expect(pending.animate).not.toHaveBeenCalled();
    cleanup();
  });

  it("keeps initial reduced-motion content static without constructing an observer", () => {
    const target = new TestElement("reveal");
    const env = environment([target], { reduced: true });
    startEditorialMotion(env.root, env.view)();
    expect(env.observers).toHaveLength(0);
    expect(target.animate).not.toHaveBeenCalled();
    expect(target.getAttribute("data-motion-state")).toBe("static");
  });

  it("focus within pending or running text cancels motion immediately and prevents a later replay", async () => {
    const pending = new TestElement("reveal");
    const pendingLink = new TestElement("link");
    pending.children = [pendingLink];
    const steps = makeSteps();
    const focusInput = new TestElement("input");
    stepTexts(steps)[0].children = [focusInput];
    const env = environment([pending, steps]);
    const cleanup = startEditorialMotion(env.root, env.view);
    env.documentListeners.get("focusin")!({ target: pendingLink });
    expect(pending.getAttribute("data-motion-state")).toBe("static");
    env.observers[0].enter(pending);
    expect(pending.animate).not.toHaveBeenCalled();
    env.observers[0].enter(steps);
    env.documentListeners.get("focusin")!({ target: focusInput });
    expect(steps.getAttribute("data-motion-state")).toBe("static");
    stepTexts(steps).forEach((text) =>
      expect(text.animations[0].cancel).toHaveBeenCalledOnce(),
    );
    await settle();
    env.observers[0].enter(steps);
    stepTexts(steps).forEach((text) =>
      expect(text.animate).toHaveBeenCalledOnce(),
    );
    cleanup();
  });

  it("cancels active animations on resize and ignores queued entries after unmount", async () => {
    const target = new TestElement("reveal");
    const env = environment([target]);
    const cleanup = startEditorialMotion(env.root, env.view);
    env.observers[0].enter(target);
    env.windowListeners.get("resize")!();
    expect(target.animations[0].cancel).toHaveBeenCalledOnce();
    expect(target.getAttribute("data-motion-state")).toBe("static");
    cleanup();
    env.observers[0].enter(target);
    expect(target.animate).toHaveBeenCalledOnce();
    await settle();
  });

  it("holds nested reveal poses from pointerdown through focus, then settles only after click target acquisition", async () => {
    const outer = new TestElement("reveal");
    const inner = new TestElement("reveal");
    const button = new TestElement("button");
    outer.children = [inner];
    inner.children = [button];
    const env = environment([outer, inner]);
    const cleanup = startEditorialMotion(env.root, env.view);
    env.observers[0].enter(outer);
    env.observers[0].enter(inner);
    const press = { target: button, button: 0, isPrimary: true, pointerId: 7 };
    env.documentListeners.get("pointerdown")!(press);
    env.documentListeners.get("focusin")!({ target: button });
    for (const target of [outer, inner]) {
      expect(target.animations[0].pause).toHaveBeenCalledOnce();
      expect(target.animations[0].cancel).not.toHaveBeenCalled();
    }
    env.documentListeners.get("pointerup")!(press);
    expect(env.frames.size).toBe(1);
    for (const target of [outer, inner])
      expect(target.animations[0].cancel).not.toHaveBeenCalled();
    env.windowListeners.get("click")!();
    expect(env.frames.size).toBe(0);
    for (const target of [outer, inner]) {
      expect(target.animations[0].cancel).toHaveBeenCalledOnce();
      expect(target.getAttribute("data-motion-state")).toBe("static");
    }
    await settle();
    cleanup();
  });

  it("settles a held pose on the next frame when a drag release produces no click", async () => {
    const target = new TestElement("reveal");
    const button = new TestElement("button");
    target.children = [button];
    const env = environment([target]);
    const cleanup = startEditorialMotion(env.root, env.view);
    env.observers[0].enter(target);
    const press = { target: button, button: 0, isPrimary: true, pointerId: 1 };
    env.documentListeners.get("pointerdown")!(press);
    env.documentListeners.get("pointerup")!(press);
    expect(target.animations[0].cancel).not.toHaveBeenCalled();
    env.flushFrames();
    expect(target.animations[0].cancel).toHaveBeenCalledOnce();
    expect(env.frames.size).toBe(0);
    await settle();
    cleanup();
  });

  for (const interruption of [
    "pointercancel",
    "keyboard",
    "reduced",
    "resize",
    "unmount",
  ] as const) {
    it(`clears a held pose and release frame immediately on ${interruption}`, async () => {
      const target = new TestElement("reveal");
      const button = new TestElement("button");
      target.children = [button];
      const env = environment([target]);
      const cleanup = startEditorialMotion(env.root, env.view);
      env.observers[0].enter(target);
      const press = {
        target: button,
        button: 0,
        isPrimary: true,
        pointerId: 1,
      };
      env.documentListeners.get("pointerdown")!(press);
      env.documentListeners.get("pointerup")!(press);
      if (interruption === "pointercancel")
        env.documentListeners.get("pointercancel")!(press);
      else if (interruption === "keyboard")
        env.windowListeners.get("keydown")!();
      else if (interruption === "reduced") env.reduceMedia.change(true);
      else if (interruption === "resize") env.windowListeners.get("resize")!();
      else cleanup();
      expect(target.animations[0].cancel).toHaveBeenCalledOnce();
      expect(env.frames.size).toBe(0);
      await settle();
      if (interruption !== "unmount") cleanup();
      expect(env.documentListeners.size).toBe(0);
      expect(env.windowListeners.size).toBe(0);
    });
  }

  it("consumes a still-pending pointer target without ever applying an offset", () => {
    const target = new TestElement("reveal");
    const button = new TestElement("button");
    target.children = [button];
    const env = environment([target]);
    const cleanup = startEditorialMotion(env.root, env.view);
    env.documentListeners.get("pointerdown")!({
      target: button,
      button: 0,
      isPrimary: true,
      pointerId: 1,
    });
    env.observers[0].enter(target);
    expect(target.animate).not.toHaveBeenCalled();
    expect(target.getAttribute("data-motion-state")).toBe("static");
    cleanup();
  });
});
