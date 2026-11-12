import { breadcrumbLabels } from "@/messages/navigation";
import Image from "next/image";
import type { ReactNode } from "react";
import { getMessages } from "@/messages";
import { getPage } from "@/content/pages";
import { routes, routeById, type Locale, type RouteId } from "@/content/routes";
import { doctor } from "@/content/doctor";
import { clinic, addresses } from "@/content/clinic";
import {
  doctorPortrait,
  doctorSecondaryPortrait,
  clinicFamilyPhoto,
} from "@/content/placeholders";
import type { ContentSection, PageContent } from "@/content/types";
import { readConfig } from "@/lib/env";
import { Arrow, InfoIcon, Phone, Pin, TextLink } from "./ui";
import { FaqAccordion, CopyAddress } from "./interactive";
import { ClinicMap } from "./clinic-map";

export function PlaceholderMedia({
  locale,
  portrait = false,
  secondary = false,
  priority = false,
}: {
  locale: Locale;
  mediaKey?: string;
  portrait?: boolean;
  secondary?: boolean;
  priority?: boolean;
}) {
  const t = getMessages(locale);
  const asset = secondary ? doctorSecondaryPortrait : doctorPortrait;
  return (
    <figure className={portrait ? "doctor-portrait" : "editorial-media"}>
      <div className="portrait-frame">
        <Image
          src={asset.src!}
          alt={secondary ? t.secondaryPortraitAlt : t.portraitAlt}
          width={asset.width!}
          height={asset.height!}
          sizes={
            secondary
              ? "(max-width: 767px) 70vw, 320px"
              : "(max-width: 767px) 90vw, (max-width: 1199px) 45vw, 520px"
          }
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          style={{ objectPosition: secondary ? "50% 38%" : "50% 38%" }}
        />
      </div>
      {!secondary && (
        <figcaption className="hero-image-note">
          <span>{t.brand}</span>
          <span>{t.portraitCredit}</span>
        </figcaption>
      )}
    </figure>
  );
}

export function AppointmentActions({
  locale,
  placement = "content",
  intent,
}: {
  locale: Locale;
  placement?: string;
  intent?: "course" | "event";
}) {
  const t = getMessages(locale);
  return (
    <div className="actions">
      <a
        className="button"
        href={`/${locale}/appointment${intent ? `?intent=${intent}` : ""}`}
        data-analytics={
          intent === "course" ? "course_interest" : "appointment_cta_click"
        }
        data-placement={placement}
      >
        {intent === "course"
          ? t.courseInquiry
          : intent === "event"
            ? t.eventInquiry
            : t.appointment}
        <Arrow size={18} />
      </a>
      <a
        className="text-link"
        href={doctor.phoneHref}
        data-analytics="contact_click"
        data-placement={placement}
      >
        <Phone />
        {t.call}
      </a>
    </div>
  );
}

export function ClinicFamilyPhoto({
  locale,
  motion = true,
  priority = false,
}: {
  locale: Locale;
  motion?: boolean;
  priority?: boolean;
}) {
  return (
    <figure
      className="family-photo"
      data-motion={motion ? "reveal" : undefined}
      data-motion-from="left"
    >
      <div className="family-photo-frame">
        <Image
          src={clinicFamilyPhoto.src!}
          alt={clinicFamilyPhoto.alt[locale]}
          width={clinicFamilyPhoto.width!}
          height={clinicFamilyPhoto.height!}
          sizes="(max-width: 767px) 90vw, (max-width: 1199px) 42vw, 480px"
          loading={priority ? "eager" : "lazy"}
          style={{ objectPosition: "35% 55%" }}
        />
      </div>
      <figcaption>Dentiko · Varna</figcaption>
    </figure>
  );
}

export function EditorialHero({
  locale,
  page,
}: {
  locale: Locale;
  page: PageContent;
}) {
  const t = getMessages(locale);
  return (
    <section className="container hero">
      <div className="hero-copy">
        <p className="eyebrow">{t.heroLocation}</p>
        <h1>{page.h1}</h1>
        <p className="hero-welcome">{t.heroLead}</p>
        <p className="intro">{t.homeIntro}</p>
        <AppointmentActions locale={locale} placement="hero" />
        <div className="hero-bottom">
          <div>
            <span className="small muted">Dentiko</span>
            <p>{t.addressShort}</p>
          </div>
          <a href={`/${locale}/first-visit`} className="hero-visit-link">
            {t.firstVisit}
            <Arrow diagonal size={18} />
          </a>
        </div>
      </div>
      <div className="hero-portrait">
        <PlaceholderMedia locale={locale} portrait priority />
        <span className="portrait-side-note" aria-hidden="true">
          {t.adultsChildren}
        </span>
      </div>
    </section>
  );
}

export function DoctorIntro({
  locale,
  compact = false,
  motion = true,
}: {
  locale: Locale;
  compact?: boolean;
  motion?: boolean;
}) {
  const t = getMessages(locale);
  return (
    <section className={`doctor-intro${compact ? " compact" : ""}`}>
      {!compact && (
        <div className="intro-portrait">
          <PlaceholderMedia locale={locale} portrait secondary />
          <span className="intro-label">{t.biographyLabel}</span>
        </div>
      )}
      <div
        className="intro-copy"
        data-motion={motion ? "reveal" : undefined}
        data-motion-from="left"
      >
        <p className="eyebrow">{t.about}</p>
        <h2>{t.doctorIntroTitle}</h2>
        <p className="editorial-text">{t.doctorIntroBody}</p>
        {!compact && (
          <div className="bio-proof">
            <span className="serif">2012</span>
            <div>
              <strong>{t.educationPlace}</strong>
              <span className="small muted">{t.educationField}</span>
            </div>
          </div>
        )}
        <TextLink href={`/${locale}/about`}>{t.moreAbout}</TextLink>
        {!compact && (
          <TextLink href={`/${locale}/about/qualifications`}>
            {t.qualificationsLink}
          </TextLink>
        )}
      </div>
      {compact && (
        <aside
          className="intro-credentials"
          data-motion="reveal"
          data-motion-from="right"
        >
          <p className="eyebrow">{t.qualifications}</p>
          <div className="credential-milestone">
            <span className="serif">2012</span>
            <p>
              {t.educationPlace}
              <br />
              <span className="muted">{t.educationField}</span>
            </p>
          </div>
          <div className="credential-milestone">
            <span className="serif">2022</span>
            <p>{t.researchRecord}</p>
          </div>
          <TextLink href={`/${locale}/about/qualifications`}>
            {t.qualificationsLink}
          </TextLink>
        </aside>
      )}
    </section>
  );
}

export function ServiceList({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  return (
    <div className="service-list">
      {routes
        .filter((r) => r.kind === "service" || r.id === "children")
        .map((r, i) => {
          const p = getPage(locale, r.id);
          return (
            <a
              className="service-row"
              href={`/${locale}${r.path}`}
              key={r.id}
              data-motion="reveal"
              data-motion-from={i % 2 ? "left" : "right"}
            >
              <span className="number">{String(i + 1).padStart(2, "0")}</span>
              <h3>{t[r.titleKey as keyof typeof t] as string}</h3>
              <p>{p.intro}</p>
              <span className="row-arrow">
                <Arrow diagonal size={20} />
              </span>
            </a>
          );
        })}
    </div>
  );
}

export function VisitSteps({
  locale,
  motion = true,
}: {
  locale: Locale;
  motion?: boolean;
}) {
  const t = getMessages(locale);
  return (
    <div className="visit-layout">
      <div className="visit-intro" data-motion="reveal" data-motion-from="left">
        <p className="eyebrow">{t.firstVisit}</p>
        <h2>{t.visitTitle}</h2>
        <p>{t.visitIntro}</p>
        <TextLink href={`/${locale}/first-visit`}>{t.firstVisit}</TextLink>
      </div>
      <ol
        className="visit-steps"
        data-motion={motion ? "visit-steps" : undefined}
        data-motion-from="right"
      >
        {t.visitSteps.map((step, i) => (
          <li key={step.title}>
            <span className="visit-number">0{i + 1}</span>
            <div>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function ContactPanel({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  return (
    <section className="contact-panel">
      <div
        className="contact-heading"
        data-motion="reveal"
        data-motion-from="left"
      >
        <p className="eyebrow">{t.contact}</p>
        <h2>{t.contactTitle}</h2>
        <p className="small muted">{t.byAppointment}</p>
        <a
          className="text-link"
          href={`/${locale}/appointment`}
          data-analytics="appointment_cta_click"
          data-placement="content"
        >
          {t.appointment}
          <Arrow size={18} />
        </a>
      </div>
      <div
        className="contact-main"
        data-motion="reveal"
        data-motion-from="right"
        data-motion-delay="80"
      >
        <p className="small muted">{t.doctorPhone}</p>
        <a
          className="contact-phone"
          href={doctor.phoneHref}
          data-analytics="contact_click"
          data-placement="content"
        >
          {doctor.phone.value}
          <Arrow diagonal size={24} />
        </a>
        <div className="contact-address">
          <Pin />
          <address>
            <strong>Dentiko</strong>
            {addresses[locale]}
          </address>
        </div>
        <a
          className="text-link"
          href={clinic.directionsUrl.value!}
          target="_blank"
          rel="noopener noreferrer"
          data-analytics="directions_click"
          data-placement="content"
        >
          {t.route}
          <Arrow diagonal size={18} />
        </a>
      </div>
    </section>
  );
}

export function HomePage({
  locale,
  page,
}: {
  locale: Locale;
  page: PageContent;
}) {
  const t = getMessages(locale);
  return (
    <>
      <EditorialHero locale={locale} page={page} />
      <div className="home-language-strip">
        <div className="container">
          <span>{t.adultsChildren}</span>
          <span>{t.languages}</span>
          <span>Dentiko · Varna</span>
        </div>
      </div>
      <div className="container section">
        <DoctorIntro locale={locale} motion />
      </div>
      <section className="services-section section">
        <div className="container services-layout">
          <div
            className="services-heading"
            data-motion="reveal"
            data-motion-from="left"
          >
            <p className="eyebrow">{t.services}</p>
            <h2>{t.servicesTitle}</h2>
            <p>{t.servicesIntro}</p>
            <TextLink href={`/${locale}/services`}>
              {t.exploreServices}
            </TextLink>
          </div>
          <div className="services-content">
            <ServiceList locale={locale} />
          </div>
        </div>
      </section>
      <section className="container section visit-section">
        <VisitSteps locale={locale} motion />
      </section>
      <section className="family-band">
        <div className="container family-section">
          <ClinicFamilyPhoto locale={locale} />
          <div
            className="family-content"
            data-motion="reveal"
            data-motion-from="right"
            data-motion-delay="80"
          >
            <p className="eyebrow">{t.children}</p>
            <h2>{t.forParents}</h2>
            <p>{t.childrenBody}</p>
            <div className="family-links">
              <TextLink href={`/${locale}/children`}>{t.children}</TextLink>
              <TextLink href={`/${locale}/children/oral-hygiene`}>
                {t.oralHygiene}
              </TextLink>
            </div>
          </div>
        </div>
      </section>
      <section className="education-band">
        <div className="container education-layout">
          <div
            className="education-meta"
            data-motion="reveal"
            data-motion-from="left"
          >
            <p className="eyebrow">{t.educationAudience}</p>
            <span>Dr. Nikolay Stanev</span>
          </div>
          <div
            className="education-copy"
            data-motion="reveal"
            data-motion-from="right"
            data-motion-delay="80"
          >
            <h2>{t.forColleagues}</h2>
            <p>{t.educationBody}</p>
            <TextLink href={`/${locale}/education`}>{t.education}</TextLink>
          </div>
        </div>
      </section>
      <section className="container section faq-layout">
        <div data-motion="reveal" data-motion-from="left">
          <p className="eyebrow">FAQ</p>
          <h2>{t.faqTitle}</h2>
          <TextLink href={`/${locale}/faq`}>{t.allFaq}</TextLink>
        </div>
        <FaqAccordion
          locale={locale}
          items={getPage(locale, "faq").faq.slice(0, 5)}
        />
      </section>
      <div className="container">
        <ContactPanel locale={locale} />
      </div>
    </>
  );
}

export function Breadcrumbs({
  locale,
  page,
}: {
  locale: Locale;
  page: PageContent;
}) {
  const t = getMessages(locale);
  const parent = page.path.startsWith("/services/")
    ? "services"
    : page.path.startsWith("/education/")
      ? "education"
      : page.path.startsWith("/children/")
        ? "children"
        : page.path.startsWith("/about/")
          ? "about"
          : null;
  return (
    <nav className="breadcrumbs" aria-label={breadcrumbLabels[locale]}>
      <ol>
        <li>
          <a href={`/${locale}`}>{t.home}</a>
          <span aria-hidden="true">/</span>
        </li>
        {parent && (
          <li>
            <a href={`/${locale}/${parent}`}>{t[parent]}</a>
            <span aria-hidden="true">/</span>
          </li>
        )}
        <li aria-current="page">{page.h1}</li>
      </ol>
    </nav>
  );
}

export function PageHero({
  locale,
  page,
  actions = false,
  media,
}: {
  locale: Locale;
  page: PageContent;
  actions?: boolean;
  media?: ReactNode;
}) {
  const t = getMessages(locale);
  const preview = readConfig().contentMode === "preview";
  return (
    <header
      className={`page-hero page-hero-${page.id}${media ? " page-hero-with-media" : ""}`}
    >
      <div className="page-hero-content">
        <p className="eyebrow">{page.eyebrow}</p>
        <h1>{page.h1}</h1>
        <p className="intro">{page.intro}</p>
        {actions && (
          <AppointmentActions
            locale={locale}
            intent={
              page.id === "broken-instrument-removal"
                ? "course"
                : page.id === "oral-hygiene"
                  ? "event"
                  : undefined
            }
          />
        )}
        {page.id === "about" && (
          <TextLink href={`/${locale}/about/qualifications`}>
            {t.qualificationsLink}
          </TextLink>
        )}
      </div>
      {preview && page.medicalReviewStatus === "pending" && (
        <p className="review-note">
          <InfoIcon />
          {t.reviewPending}
        </p>
      )}
      {media && <div className="page-hero-media">{media}</div>}
    </header>
  );
}

export function ContentSections({
  sections,
  locale,
}: {
  sections: ContentSection[];
  locale: Locale;
}) {
  return (
    <div className="content-sections" lang={locale}>
      {sections.map((s, i) => (
        <section className="content-section" key={`${s.title}-${i}`}>
          <h2 data-motion="reveal" data-motion-from={i % 2 ? "right" : "left"}>
            {s.title}
          </h2>
          <div
            className="section-body"
            data-motion="reveal"
            data-motion-from={i % 2 ? "left" : "right"}
            data-motion-delay="80"
          >
            {s.body.map((p, n) => (
              <p key={n}>{p}</p>
            ))}
            {s.items && (
              <ul>
                {s.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
export function QualificationList({
  sections,
  locale,
}: {
  sections: ContentSection[];
  locale: Locale;
}) {
  return <ContentSections sections={sections} locale={locale} />;
}

export function ContentAside({
  locale,
  children,
}: {
  locale: Locale;
  children?: ReactNode;
}) {
  const t = getMessages(locale);
  return (
    <aside
      className="content-aside"
      data-motion="reveal"
      data-motion-from="right"
    >
      <p className="eyebrow">Dentiko · Varna</p>
      <h2>{t.contactTitle}</h2>
      <p>{t.byAppointment}</p>
      <a href={`/${locale}/appointment`} className="button">
        {t.appointment}
        <Arrow size={16} />
      </a>
      <a className="text-link" href={doctor.phoneHref}>
        {doctor.phone.value}
      </a>
      {children}
    </aside>
  );
}

export function RelatedPages({
  locale,
  ids,
}: {
  locale: Locale;
  ids: RouteId[];
}) {
  const t = getMessages(locale);
  return (
    ids.length > 0 && (
      <section
        className="section related-section"
        data-motion="reveal"
        data-motion-from="up"
      >
        <p className="eyebrow">{t.related}</p>
        <div className="related-links">
          {ids.map((id) => (
            <a href={`/${locale}${routeById(id)!.path}`} key={id}>
              {getPage(locale, id).h1}
              <Arrow diagonal />
            </a>
          ))}
        </div>
      </section>
    )
  );
}

export function CourseSummary({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const course = getPage(locale, "broken-instrument-removal");
  return (
    <section className="course-summary">
      <div data-motion="reveal" data-motion-from="left">
        <p className="eyebrow">{t.educationAudience}</p>
        <h2>{course.h1}</h2>
      </div>
      <div data-motion="reveal" data-motion-from="right" data-motion-delay="80">
        <p className="muted">{t.courseDates}</p>
        <a
          className="text-link"
          href={`/${locale}/education/broken-instrument-removal`}
        >
          {t.learnMore}
          <Arrow size={18} />
        </a>
      </div>
    </section>
  );
}

export function ContactDetails({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  return (
    <div className="contact-page">
      <div className="contact-details">
        <section
          className="contact-block"
          data-motion="reveal"
          data-motion-from="left"
        >
          <h2>{t.doctorPhone}</h2>
          <a
            className="contact-phone"
            href={doctor.phoneHref}
            data-analytics="contact_click"
            data-placement="content"
          >
            {doctor.phone.value}
            <Arrow diagonal size={24} />
          </a>
          <p className="muted">{t.byAppointment}</p>
        </section>
        <section
          className="contact-block"
          data-motion="reveal"
          data-motion-from="right"
        >
          <h2>{t.reception}</h2>
          {clinic.receptionPhones.value!.map((p, i) => (
            <a
              href={clinic.receptionPhoneHrefs[i]}
              className="reception-number"
              key={p}
            >
              {p}
            </a>
          ))}
        </section>
        <section
          className="contact-block"
          data-motion="reveal"
          data-motion-from="left"
        >
          <h2>{t.availableLanguages}</h2>
          <p className="muted">{t.languages}</p>
        </section>
      </div>
      <div className="contact-location">
        <ClinicMap locale={locale} />
        <div data-motion="reveal" data-motion-from="right">
          <p className="eyebrow">Dentiko · Varna</p>
          <h2>{t.addressLabel}</h2>
          <address>{addresses[locale]}</address>
          <CopyAddress locale={locale} address={addresses[locale]} />
        </div>
        <a
          className="button secondary"
          href={clinic.directionsUrl.value!}
          target="_blank"
          rel="noopener noreferrer"
          data-analytics="directions_click"
          data-placement="content"
        >
          {t.route}
          <Arrow diagonal size={18} />
        </a>
      </div>
    </div>
  );
}
