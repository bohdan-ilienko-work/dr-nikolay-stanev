"use client";
import { useId, useState } from "react";
import { getMessages } from "@/messages";
import { routeById, type Locale } from "@/content/routes";
import type { FaqItem } from "@/content/types";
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
  return (
    <div className="faq-list">
      {items.map((item, i) => (
        <div className="faq-item" key={item.question}>
          <h3>
            <button
              className="faq-question"
              id={`${prefix}-q${i}`}
              aria-expanded={expanded.includes(i)}
              aria-controls={`${prefix}-a${i}`}
              onClick={() =>
                setExpanded((v) =>
                  v.includes(i) ? v.filter((n) => n !== i) : [...v, i],
                )
              }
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
            hidden={!expanded.includes(i)}
          >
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
      ))}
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
      <p aria-live="polite" className="small muted">
        {message}
      </p>
    </div>
  );
}
