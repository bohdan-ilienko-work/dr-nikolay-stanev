import { credentialEvidenceLabels } from "@/messages/credential-evidence";
import Image from "next/image";
import type { Locale } from "@/content/routes";
import { credentialDocument, getCredentials } from "@/content/credentials";
import "./credentials-evidence.css";

/** A real research document accompanies a sourced, text-first chronology. */
export function CredentialsEvidence({ locale }: { locale: Locale }) {
  const copy = credentialEvidenceLabels[locale];
  return (
    <section className="credentials-evidence" aria-label={copy.timeline}>
      <aside className="credentials-document" aria-label={copy.document}>
        <figure>
          <a
            className="credentials-document-cover"
            href={credentialDocument.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={copy.readPdf}
          >
            <Image
              src={credentialDocument.previewSrc}
              alt={credentialDocument.alt[locale]}
              width={credentialDocument.width}
              height={credentialDocument.height}
              sizes="240px"
              loading="lazy"
            />
          </a>
          <figcaption>{copy.caption}</figcaption>
        </figure>
        <p className="credentials-document-description">
          {credentialDocument.description[locale]}
        </p>
        <a
          className="credentials-document-link"
          href={credentialDocument.originalUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {copy.readPdf} <span aria-hidden="true">↗</span>
        </a>
      </aside>
      <ol className="credentials-timeline">
        {getCredentials(locale).map((credential, index) => (
          <li
            className="credentials-entry"
            key={credential.id}
            data-motion="reveal"
            data-motion-from={index % 2 ? "right" : "left"}
          >
            {credential.year !== null && (
              <p className="credentials-year">{credential.year}</p>
            )}
            <h2>{credential.title}</h2>
            <p className="credentials-summary">{credential.summary}</p>
            <ul className="credentials-sources" aria-label={copy.sources}>
              {credential.links.map((link) => (
                <li key={`${link.type}-${link.url}`}>
                  <a href={link.url} target="_blank" rel="noopener noreferrer">
                    {link.label} <span aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
