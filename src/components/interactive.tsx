"use client";
import { useEffect, useId, useState } from "react";
import { getMessages } from "@/messages";
import { routeById, type Locale } from "@/content/routes";
import type { FaqItem } from "@/content/types";
import "./faq.css";
export function FaqAccordion({
  items,
  locale,
}: {
  items: FaqItem[];
  locale: Locale;
}) {
  const t = getMessages(locale);
  const prefix = useId();
  const [expanded, setExpanded] = useState<number[]>([]);
  const [enhanced, setEnhanced] = useState(false);
  useEffect(() => {
    // Closed SSR content stays compatible with the no-JavaScript override.
    const frame = requestAnimationFrame(() => setEnhanced(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const toggle = (index: number, button: HTMLButtonElement) => {
    const answer = document.getElementById(`${prefix}-a${index}`);
    if (expanded.includes(index) && answer?.contains(document.activeElement)) {
      button.focus();
    }
    // Accessibility state changes now; the optional CSS transition never gates it.
    setExpanded((current) =>
      current.includes(index)
        ? current.filter((value) => value !== index)
        : [...current, index],
    );
  };

  return (
    <div className="faq-list">
      {items.map((item, i) => {
        const open = expanded.includes(i);
        return (
          <div
            className="faq-item"
            key={item.question}
            data-motion="reveal"
            data-motion-from={i % 2 ? "left" : "right"}
          >
            <h3>
              <button
                className="faq-question"
                id={`${prefix}-q${i}`}
                aria-expanded={open}
                aria-controls={`${prefix}-a${i}`}
                onClick={(event) => toggle(i, event.currentTarget)}
              >
                {item.question}
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                >
                  <path
                    d="M3 10h14M10 3v14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                  />
                </svg>
              </button>
            </h3>
            <div
              className="faq-answer"
              id={`${prefix}-a${i}`}
              role="region"
              aria-labelledby={`${prefix}-q${i}`}
              hidden={!enhanced && !open}
              aria-hidden={enhanced ? !open : undefined}
              inert={enhanced && !open ? true : undefined}
              data-faq-enhanced={enhanced ? "true" : undefined}
              data-faq-open={open ? "true" : "false"}
            >
              <div className="faq-answer-clip">
                <div className="faq-answer-content">
                  <p>{item.answer}</p>
                  {item.linkId && (
                    <a
                      className="text-link"
                      href={`/${locale}${routeById(item.linkId)!.path}`}
                    >
                      {t.faqMore} →
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
export function CopyAddress({
  locale,
  address,
}: {
  locale: Locale;
  address: string;
}) {
  const t = getMessages(locale);
  const [message, setMessage] = useState("");
  return (
    <div>
      <button
        className="copy-button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(address);
            setMessage(t.copied);
          } catch {
            setMessage(t.copyFailed);
          }
        }}
      >
        {t.copyAddress}
      </button>
      <p aria-live="polite" className="small muted copy-status">
        {message}
      </p>
    </div>
  );
}
