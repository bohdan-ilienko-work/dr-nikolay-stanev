"use client";

import { languageNames } from "@/messages/language";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { Locale } from "@/content/routes";
import { doctor } from "@/content/doctor";
import {
  draftMailto,
  draftTemplate,
  validRecipient,
} from "@/lib/appointment/draft";
import type {
  AppointmentDraft,
  AppointmentIntent,
  ComposerErrors,
  ComposerField,
} from "@/lib/appointment/composition";
import { appointmentMessages } from "./messages";
import "./appointment.css";

export type AppointmentComposerProps = {
  locale: Locale;
  intent?: AppointmentIntent;
  recipient?: string | null;
  recipientConfirmed?: boolean;
  onClose?: () => void;
  embedded?: boolean;
};

export function AppointmentComposer({
  locale,
  intent = "patient",
  recipient = null,
  recipientConfirmed = false,
  onClose,
  embedded = false,
}: AppointmentComposerProps) {
  const copy = appointmentMessages[locale];
  const base = useId();
  const firstInput = useRef<HTMLInputElement>(null);
  const preview = useRef<HTMLHeadingElement>(null);
  const formElement = useRef<HTMLFormElement>(null);
  const [contactMethod, setContactMethod] = useState<"phone" | "email">(
    "phone",
  );
  const [draft, setDraft] = useState<AppointmentDraft | null>(null);
  const [errors, setErrors] = useState<ComposerErrors>({});
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const [editing, setEditing] = useState(true);
  const [purpose, setPurpose] = useState<AppointmentIntent>(intent);
  const [hydrated, setHydrated] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [validationUnavailable, setValidationUnavailable] = useState(false);
  const preparingRef = useRef(false);
  const mounted = useRef(true);
  const recipientEmail = validRecipient(recipient);
  useEffect(() => {
    if (embedded && hydrated) firstInput.current?.focus();
  }, [embedded, hydrated]);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setHydrated(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    if (!editing) preview.current?.focus();
  }, [editing]);
  useEffect(() => {
    if (embedded) return;
    const requested = new URLSearchParams(window.location.search).get("intent");
    if (requested !== "course" && requested !== "event") return;
    const frame = requestAnimationFrame(() => setPurpose(requested));
    return () => cancelAnimationFrame(frame);
  }, [embedded]);

  const id = (field: string) => `${base}-${field}`;
  const errorText = (field: ComposerField) =>
    field === "name"
      ? copy.invalidName
      : field === "phone"
        ? copy.invalidPhone
        : field === "email"
          ? copy.invalidEmail
          : field === "reason"
            ? copy.invalidReason
            : field === "privacyAcknowledged"
              ? copy.invalidPrivacy
              : copy.invalidField;
  const error = (field: ComposerField) =>
    errors[field] ? (
      <span className="composer-error" id={id(`${field}-error`)}>
        {errorText(field)}
      </span>
    ) : null;
  const fieldAttributes = (field: ComposerField) => ({
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? id(`${field}-error`) : undefined,
  });

  async function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hydrated || preparingRef.current) return;
    const values = new FormData(event.currentTarget);
    const raw = {
      name: values.get("name"),
      contactMethod,
      ...(contactMethod === "phone"
        ? { phone: values.get("phone") }
        : { email: values.get("email") }),
      communicationLocale: values.get("communicationLocale"),
      intent: values.get("intent"),
      reason: values.get("reason"),
      privacyAcknowledged: values.get("privacyAcknowledged") === "on",
    };
    preparingRef.current = true;
    setPreparing(true);
    setValidationUnavailable(false);
    try {
      const { compositionSchema, compositionErrors } =
        await import("@/lib/appointment/composition");
      if (!mounted.current) return;
      const result = compositionSchema.safeParse(raw);
      if (!result.success) {
        const next = compositionErrors(result.error);
        setErrors(next);
        const first = [
          "name",
          "contactMethod",
          "phone",
          "email",
          "communicationLocale",
          "intent",
          "reason",
          "privacyAcknowledged",
        ].find((field) => next[field as ComposerField]);
        requestAnimationFrame(() => {
          const input = formElement.current?.elements.namedItem(
            first || "name",
          );
          if (input instanceof HTMLElement) input.focus();
        });
        return;
      }
      setErrors({});
      setDraft(result.data);
      setCopyState("idle");
      setEditing(false);
    } catch {
      if (mounted.current) setValidationUnavailable(true);
    } finally {
      preparingRef.current = false;
      if (mounted.current) setPreparing(false);
    }
  }

  async function copyTemplate() {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draftTemplate(locale, draft).body);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  const Heading = embedded ? "h3" : "h2";
  return (
    <section className="appointment-composer" data-private-composer>
      <div hidden={!editing}>
        <Heading className="composer-title">{copy.formTitle}</Heading>
        <p className="composer-intro">{copy.intro}</p>
        <p className="composer-no-script" hidden={hydrated}>
          {copy.noScript}{" "}
          <a className="composer-call" href={doctor.phoneHref}>
            {copy.call}
          </a>
        </p>
        <form
          ref={formElement}
          onSubmit={prepare}
          method="dialog"
          noValidate
          className="composer-form"
        >
          <fieldset className="composer-fields" disabled={!hydrated}>
            <div className="composer-field">
              <label htmlFor={id("name")}>{copy.name}</label>
              <input
                ref={firstInput}
                id={id("name")}
                name="name"
                type="text"
                maxLength={100}
                autoComplete="name"
                required
                {...fieldAttributes("name")}
              />
              {error("name")}
            </div>
            <div className="composer-field">
              <label htmlFor={id("contactMethod")}>{copy.contactMethod}</label>
              <select
                id={id("contactMethod")}
                name="contactMethod"
                value={contactMethod}
                onChange={(event) => {
                  setContactMethod(event.target.value as "phone" | "email");
                  setErrors({});
                }}
                {...fieldAttributes("contactMethod")}
              >
                <option value="phone">{copy.phone}</option>
                <option value="email">{copy.email}</option>
              </select>
            </div>
            {contactMethod === "phone" ? (
              <div className="composer-field">
                <label htmlFor={id("phone")}>{copy.phone}</label>
                <input
                  id={id("phone")}
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={40}
                  required
                  {...fieldAttributes("phone")}
                />
                {error("phone")}
              </div>
            ) : (
              <div className="composer-field">
                <label htmlFor={id("email")}>{copy.email}</label>
                <input
                  id={id("email")}
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  maxLength={254}
                  {...fieldAttributes("email")}
                  aria-describedby={`${id("email-hint")}${errors.email ? ` ${id("email-error")}` : ""}`}
                />
                <span className="composer-hint" id={id("email-hint")}>
                  {copy.emailHint}
                </span>
                {error("email")}
              </div>
            )}
            <div className="composer-field">
              <label htmlFor={id("communicationLocale")}>
                {copy.communicationLocale}
              </label>
              <select
                id={id("communicationLocale")}
                name="communicationLocale"
                defaultValue={locale}
                {...fieldAttributes("communicationLocale")}
              >
                <option value="bg">{languageNames.bg}</option>
                <option value="ru">{languageNames.ru}</option>
                <option value="en">{languageNames.en}</option>
                <option value="fr">{languageNames.fr}</option>
              </select>
            </div>
            <div className="composer-field composer-span">
              <label htmlFor={id("intent")}>{copy.intent}</label>
              <select
                id={id("intent")}
                name="intent"
                value={purpose}
                onChange={(event) =>
                  setPurpose(event.target.value as AppointmentIntent)
                }
                {...fieldAttributes("intent")}
              >
                <option value="patient">{copy.patient}</option>
                <option value="course">{copy.course}</option>
                <option value="event">{copy.event}</option>
              </select>
            </div>
            <div className="composer-field composer-span">
              <label htmlFor={id("reason")}>{copy.reason}</label>
              <textarea
                id={id("reason")}
                name="reason"
                rows={3}
                maxLength={500}
                aria-invalid={Boolean(errors.reason)}
                aria-describedby={`${id("reason-hint")}${errors.reason ? ` ${id("reason-error")}` : ""}`}
              />
              <span className="composer-hint" id={id("reason-hint")}>
                {copy.reasonHint}
              </span>
              {error("reason")}
            </div>
            <div className="composer-privacy composer-span">
              <label htmlFor={id("privacyAcknowledged")}>
                <input
                  id={id("privacyAcknowledged")}
                  name="privacyAcknowledged"
                  type="checkbox"
                  required
                  {...fieldAttributes("privacyAcknowledged")}
                />
                <span>
                  {copy.privacy}{" "}
                  <a
                    href={`/${locale}/privacy`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {copy.privacyLink}
                  </a>
                </span>
              </label>
              {error("privacyAcknowledged")}
            </div>
            <div className="composer-span">
              <button
                className="button composer-primary"
                type="submit"
                disabled={preparing}
              >
                {preparing ? copy.preparing : copy.prepare}
                <span aria-hidden="true">↗</span>
              </button>
            </div>
            <p
              className="composer-status composer-span"
              role="status"
              aria-live="polite"
            >
              {validationUnavailable
                ? copy.validationUnavailable
                : preparing
                  ? copy.preparing
                  : Object.keys(errors).length
                    ? copy.validationSummary
                    : ""}
            </p>
          </fieldset>
        </form>
      </div>
      {!editing && draft ? (
        <div className="composer-preview">
          <Heading ref={preview} tabIndex={-1} className="composer-title">
            {copy.previewTitle}
          </Heading>
          <p className="composer-intro">{copy.previewIntro}</p>
          <p className="composer-recipient">
            {recipientEmail ? (
              <>
                <strong>{copy.recipientLabel}</strong> {recipientEmail}
                {!recipientConfirmed && (
                  <span className="composer-recipient-caution">
                    {copy.recipientCaution}
                  </span>
                )}
              </>
            ) : (
              copy.recipientMissing
            )}
          </p>
          <pre className="composer-template" tabIndex={0}>
            {draftTemplate(locale, draft).body}
          </pre>
          <div className="composer-actions">
            <a
              className="button"
              href={draftMailto(recipientEmail, locale, draft)}
              data-private-compose-handoff
            >
              {copy.openEmail}
              <span aria-hidden="true">↗</span>
            </a>
            <button
              className="button secondary"
              type="button"
              onClick={() => {
                void copyTemplate();
              }}
            >
              {copy.copy}
            </button>
            <a className="composer-call" href={doctor.phoneHref}>
              {copy.call}
            </a>
          </div>
          <div className="composer-back">
            <button
              type="button"
              onClick={() => {
                setEditing(true);
                requestAnimationFrame(() => firstInput.current?.focus());
              }}
            >
              {copy.edit}
            </button>
            {onClose && (
              <button type="button" onClick={onClose}>
                {copy.close}
              </button>
            )}
          </div>
          <p
            className="composer-status composer-copy-status"
            role="status"
            aria-live="polite"
          >
            {copyState === "copied"
              ? copy.copyDone
              : copyState === "failed"
                ? copy.copyError
                : ""}
          </p>
        </div>
      ) : null}
    </section>
  );
}
