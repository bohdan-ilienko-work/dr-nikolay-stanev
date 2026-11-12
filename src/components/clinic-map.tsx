import { clinicMapCopy } from "@/messages/clinic";
import type { Locale } from "@/content/routes";
import { clinic } from "@/content/clinic";
import "./clinic-map.css";

export const CLINIC_DIRECTIONS_URL = clinic.directionsUrl.value!;

export function ClinicMap({
  locale,
  className = "",
}: {
  locale: Locale;
  className?: string;
}) {
  const text = clinicMapCopy[locale];
  const labels = locale === "bg" || locale === "ru" ? "bg" : "latin";
  const base = `/images/maps/dentiko-neighbourhood-${labels}`;
  return (
    <figure className={`clinic-map ${className}`.trim()}>
      <a
        className="clinic-map-frame"
        href={CLINIC_DIRECTIONS_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={text.open}
        data-analytics="directions_click"
        data-placement="content"
      >
        <picture>
          <source media="(max-width: 767px)" srcSet={`${base}-mobile.svg`} />
          {/* Local SVG is intentionally served without a remote map SDK. */}
          <img
            src={`${base}.svg`}
            alt={text.alt}
            width={1000}
            height={680}
            loading="lazy"
            decoding="async"
          />
        </picture>
      </a>
      <figcaption className="clinic-map-caption">
        <span>{text.caption}</span>
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
          lang="en"
        >
          © OpenStreetMap contributors
        </a>
      </figcaption>
    </figure>
  );
}
