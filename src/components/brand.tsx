import Image from "next/image";
import { getMessages } from "@/messages";
import type { Locale } from "@/content/routes";

/** User-provided artwork remains unchanged; adjacent text supplies its accessible name. */
export function Wordmark({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  return (
    <a className="wordmark" href={`/${locale}`}>
      <Image
        className="wordmark-symbol"
        src="/brand/stanev-logo.png"
        alt=""
        width={752}
        height={732}
        sizes="(max-width: 600px) 40px, 52px"
        priority
      />
      <span className="wordmark-copy">
        <span className="wordmark-name">{t.brand}</span>
        <span className="wordmark-tag">{t.tagline}</span>
      </span>
    </a>
  );
}
