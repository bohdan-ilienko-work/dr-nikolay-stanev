"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentType,
} from "react";
import type { Locale } from "@/content/routes";
import { doctor } from "@/content/doctor";
import { useConsent } from "@/components/consent";
import {
  CONSENT_COOKIE,
  cookieValue,
  isCurrentConsentVersion,
  parseConsent,
} from "@/lib/consent/registry";
import type { Placement } from "@/lib/analytics/adapter";
import type { AppointmentComposerProps } from "./AppointmentComposer";
import type { AppointmentIntent } from "@/lib/appointment/composition";
import { pauseAppointmentAnalytics } from "@/lib/appointment/analytics-gate";
import { appointmentMessages } from "./messages";
import "./appointment.css";

let composerImport: Promise<typeof import("./AppointmentComposer")> | null =
  null;
export function AppointmentModalController({
  locale,
  recipient = null,
  recipientConfirmed = false,
}: {
  locale: Locale;
  recipient?: string | null;
  recipientConfirmed?: boolean;
}) {
  const copy = appointmentMessages[locale];
  const consent = useConsent();
  const consentRef = useRef(consent);
  const dialog = useRef<HTMLDialogElement>(null);
  const originTrigger = useRef<HTMLElement | null>(null);
  const originalOverflow = useRef("");
  const isOpen = useRef(false);
  const pointerStartedOutside = useRef(false);
  const [opening, setOpening] = useState<{
    intent: AppointmentIntent;
    key: number;
  } | null>(null);
  const [Composer, setComposer] =
    useState<ComponentType<AppointmentComposerProps> | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const titleId = useId();
  useEffect(() => {
    consentRef.current = consent;
  }, [consent]);

  const trapTab = useCallback(
    (event: {
      key: string;
      shiftKey: boolean;
      ctrlKey?: boolean;
      metaKey?: boolean;
      altKey?: boolean;
      defaultPrevented: boolean;
      preventDefault(): void;
    }) => {
      const element = dialog.current;
      if (
        event.key !== "Tab" ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.defaultPrevented ||
        !isOpen.current ||
        !element?.open
      )
        return;
      const focusable = Array.from(
        element.querySelectorAll<HTMLElement>(
          "a[href],button,input,select,textarea,[tabindex]",
        ),
      ).filter(
        (item) =>
          item.tabIndex >= 0 &&
          !item.matches(":disabled") &&
          !item.closest('[hidden],[aria-hidden="true"]') &&
          item.getClientRects().length > 0 &&
          getComputedStyle(item).visibility !== "hidden",
      );
      if (!focusable.length) {
        event.preventDefault();
        element.focus();
        return;
      }
      const index = focusable.indexOf(document.activeElement as HTMLElement);
      const next =
        index < 0
          ? event.shiftKey
            ? focusable.length - 1
            : 0
          : (index + (event.shiftKey ? -1 : 1) + focusable.length) %
            focusable.length;
      event.preventDefault();
      focusable[next].focus();
    },
    [],
  );

  function close() {
    if (!isOpen.current) return;
    isOpen.current = false;
    pointerStartedOutside.current = false;
    dialog.current?.close();
    setOpening(null);
    document.documentElement.removeAttribute("data-appointment-open");
    document.body.style.overflow = originalOverflow.current;
    const current = parseConsent(cookieValue(document.cookie, CONSENT_COOKIE));
    if (
      consentRef.current?.analytics &&
      isCurrentConsentVersion(current) &&
      current.data?.logAcknowledged &&
      current.categories.includes("analytics")
    )
      consentRef.current.adapter.allow(location.pathname);
    requestAnimationFrame(() => {
      const trigger = originTrigger.current;
      if (trigger?.isConnected && trigger.getClientRects().length)
        trigger.focus();
      else
        document
          .querySelector<HTMLElement>(
            'header button[aria-haspopup="dialog"], header a',
          )
          ?.focus();
      originTrigger.current = null;
    });
  }

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.shiftKey ||
        !(event.target instanceof Element)
      )
        return;
      const anchor = event.target.closest<HTMLAnchorElement>("a[href]");
      if (
        !anchor ||
        anchor.hasAttribute("data-appointment-fallback") ||
        anchor.hasAttribute("download") ||
        (anchor.target && anchor.target !== "_self")
      )
        return;
      const target = new URL(anchor.href, location.href);
      if (
        target.origin !== location.origin ||
        target.pathname.replace(/\/$/, "") !== `/${locale}/appointment`
      )
        return;
      event.preventDefault();
      event.stopPropagation();
      if (isOpen.current) return;
      originTrigger.current = anchor;
      const enclosingDialog = anchor.closest<HTMLDialogElement>("dialog[open]");
      if (enclosingDialog) {
        enclosingDialog.close();
        document.body.style.overflow = "";
        originTrigger.current = document.querySelector<HTMLElement>(
          'header button[aria-haspopup="dialog"]',
        );
      }
      originalOverflow.current = document.body.style.overflow;
      const requested = target.searchParams.get("intent");
      const intent: AppointmentIntent =
        requested === "course" || requested === "event" ? requested : "patient";
      const placement = (anchor.dataset.placement ||
        (anchor.closest("header")
          ? "header"
          : anchor.closest("footer")
            ? "footer"
            : "content")) as Placement;
      consentRef.current?.adapter.track(
        intent === "course" ? "course_interest" : "appointment_cta_click",
        placement,
      );
      if (consentRef.current)
        pauseAppointmentAnalytics(
          consentRef.current.adapter,
          process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID,
          window as unknown as Record<string, unknown>,
        );
      isOpen.current = true;
      setLoadFailed(false);
      setOpening({ intent, key: Date.now() });
      composerImport ??= import("./AppointmentComposer");
      void composerImport
        .then((module) => setComposer(() => module.AppointmentComposer))
        .catch(() => {
          composerImport = null;
          setLoadFailed(true);
        });
    };
    window.addEventListener("click", handleClick, true);
    return () => window.removeEventListener("click", handleClick, true);
  }, [locale]);

  useEffect(() => {
    if (!opening) return;
    document.documentElement.setAttribute("data-appointment-open", "true");
    document.body.style.overflow = "hidden";
    if (!dialog.current?.open) {
      if (dialog.current) dialog.current.scrollTop = 0;
      dialog.current?.showModal();
    }
    requestAnimationFrame(() =>
      dialog.current
        ?.querySelector<HTMLInputElement>('input[name="name"]')
        ?.focus(),
    );
    window.addEventListener("keydown", trapTab, true);
    return () => {
      window.removeEventListener("keydown", trapTab, true);
      document.documentElement.removeAttribute("data-appointment-open");
      document.body.style.overflow = originalOverflow.current;
    };
  }, [opening, trapTab]);

  return (
    <dialog
      ref={dialog}
      className="appointment-dialog"
      aria-labelledby={titleId}
      onKeyDown={trapTab}
      onPointerDown={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        pointerStartedOutside.current =
          event.button === 0 &&
          event.target === event.currentTarget &&
          (event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom);
      }}
      onPointerCancel={() => {
        pointerStartedOutside.current = false;
      }}
      onClick={(event) => {
        const startedOutside = pointerStartedOutside.current;
        pointerStartedOutside.current = false;
        if (!startedOutside || event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom
        ) {
          event.preventDefault();
          event.stopPropagation();
          close();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClose={close}
    >
      <header className="appointment-dialog-header">
        <div>
          <p className="appointment-dialog-brand">{copy.brand}</p>
          <h2 id={titleId}>{copy.modalTitle}</h2>
        </div>
        <button
          className="appointment-dialog-close"
          type="button"
          aria-label={copy.close}
          onClick={close}
        >
          ×
        </button>
      </header>
      <div className="appointment-dialog-body">
        {opening ? (
          Composer ? (
            <Composer
              key={opening.key}
              locale={locale}
              intent={opening.intent}
              recipient={recipient}
              recipientConfirmed={recipientConfirmed}
              onClose={close}
              embedded
            />
          ) : loadFailed ? (
            <div className="composer-load-error">
              <p role="alert">{copy.loadError}</p>
              <a
                className="button"
                href={`/${locale}/appointment${opening.intent !== "patient" ? `?intent=${opening.intent}` : ""}`}
                data-appointment-fallback
              >
                {copy.openPage}
              </a>
              <a className="composer-call" href={doctor.phoneHref}>
                {copy.call}
              </a>
            </div>
          ) : (
            <p role="status" aria-live="polite">
              {copy.loading}
            </p>
          )
        ) : null}
      </div>
    </dialog>
  );
}
