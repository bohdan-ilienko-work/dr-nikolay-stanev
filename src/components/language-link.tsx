"use client";

import { languageChoiceNotices } from "@/messages/language";
import { useState, type MouseEvent, type ReactNode } from "react";
import type { Locale } from "@/content/routes";
import { useConsent } from "@/components/consent";

let navigating = false;

export function LanguageChoiceNotice({ locale }: { locale: Locale }) {
  return (
    <p className="language-choice-note">{languageChoiceNotices[locale]}</p>
  );
}

/** Real anchors remain usable without JS and with normal new-tab shortcuts. */
export function LanguageLink({
  locale,
  href,
  children,
  current = false,
}: {
  locale: Locale;
  href: string;
  children: ReactNode;
  current?: boolean;
}) {
  const consent = useConsent();
  const [pending, setPending] = useState(false);
  async function choose(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey
    )
      return;
    event.preventDefault();
    if (navigating) return;
    navigating = true;
    setPending(true);
    try {
      const saved = await consent?.rememberLanguage(locale);
      if (saved) {
        // Refresh the old permanently cached / -> /bg mapping from earlier
        // versions. The new response is a private, non-cacheable 307.
        await fetch("/", { cache: "reload", redirect: "manual" }).catch(
          () => {},
        );
      }
    } catch {
      // A visitor can still change the URL language when saving is unavailable.
    } finally {
      window.location.assign(href);
      navigating = false;
      setPending(false);
    }
  }
  return (
    <a
      href={href}
      hrefLang={locale}
      lang={locale}
      translate="no"
      aria-current={current ? "true" : undefined}
      aria-busy={pending || undefined}
      onClick={choose}
    >
      {children}
    </a>
  );
}
