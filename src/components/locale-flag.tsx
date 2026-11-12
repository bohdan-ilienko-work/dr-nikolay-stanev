import type { Locale } from "@/content/routes";

/** Decorative language cues; readable native language names remain alongside them. */
export function LocaleFlag({ locale }: { locale: Locale }) {
  return (
    <svg
      className="locale-flag"
      width="24"
      height="16"
      viewBox="0 0 24 16"
      aria-hidden="true"
      focusable="false"
    >
      {locale === "bg" ? (
        <>
          <path fill="#fff" d="M0 0h24v5.334H0z" />
          <path fill="#00966e" d="M0 5.333h24v5.334H0z" />
          <path fill="#d62612" d="M0 10.666h24V16H0z" />
        </>
      ) : locale === "ru" ? (
        <>
          <path fill="#fff" d="M0 0h24v5.334H0z" />
          <path fill="#0039a6" d="M0 5.333h24v5.334H0z" />
          <path fill="#d52b1e" d="M0 10.666h24V16H0z" />
        </>
      ) : locale === "fr" ? (
        <>
          <path fill="#002395" d="M0 0h8v16H0z" />
          <path fill="#fff" d="M8 0h8v16H8z" />
          <path fill="#ed2939" d="M16 0h8v16h-8z" />
        </>
      ) : (
        <>
          <path fill="#012169" d="M0 0h24v16H0z" />
          <path d="m0 0 24 16M24 0 0 16" stroke="#fff" strokeWidth="4" />
          <path d="m0 0 24 16M24 0 0 16" stroke="#c8102e" strokeWidth="1.6" />
          <path d="M12 0v16M0 8h24" stroke="#fff" strokeWidth="5.5" />
          <path d="M12 0v16M0 8h24" stroke="#c8102e" strokeWidth="3" />
        </>
      )}
    </svg>
  );
}
