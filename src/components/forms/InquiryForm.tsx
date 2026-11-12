"use client";

import { languageNames } from "@/messages/language";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import {
  approvedCourseId,
  type InquiryFieldErrors,
  type InquiryField,
  type InquiryLocale,
  type InquiryIntent,
} from "@/lib/inquiries/contract";
import { inquiryMessages } from "./messages";
import { inquiryIntentFromSearch } from "./intent";
import "./forms.css";

type FormState =
  | "idle"
  | "validating"
  | "submitting"
  | "accepted"
  | "validation-error"
  | "rate-limited"
  | "delivery-error"
  | "disabled"
  | "mock-success";

export function InquiryForm({
  locale,
  intent = "patient",
  mode,
}: {
  locale: InquiryLocale;
  intent?: InquiryIntent;
  mode: "disabled" | "mock";
}) {
  const text = inquiryMessages[locale];
  const formId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const submitting = useRef(false);
  const mounted = useRef(false);
  const activeRequest = useRef<AbortController | null>(null);
  const [state, setState] = useState<FormState>(
    mode === "disabled" ? "disabled" : "idle",
  );
  const [errors, setErrors] = useState<InquiryFieldErrors>({});
  const [contactMethod, setContactMethod] = useState<"phone" | "email">(
    "phone",
  );
  const [purpose, setPurpose] = useState<InquiryIntent>(intent);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      activeRequest.current?.abort();
    };
  }, []);
  useEffect(() => {
    if (mode === "disabled") return;
    const requested = inquiryIntentFromSearch(window.location.search, intent);
    if (requested === intent) return;
    // Keep the server/client first render identical, then synchronise browser-only query state.
    const frame = window.requestAnimationFrame(() => setPurpose(requested));
    return () => window.cancelAnimationFrame(frame);
  }, [intent, mode]);

  const fieldId = (field: string) => `${formId}-${field}`;
  const errorId = (field: string) => `${fieldId(field)}-error`;
  const fieldMessage = (field: InquiryField) =>
    field === "name"
      ? text.invalidName
      : field === "phone"
        ? text.invalidPhone
        : field === "email"
          ? text.invalidEmail
          : field === "privacyAcknowledged"
            ? text.invalidPrivacy
            : text.invalid;
  const fieldError = (field: InquiryField) =>
    errors[field] ? (
      <span className="inquiry-error" id={errorId(field)}>
        {fieldMessage(field)}
      </span>
    ) : null;
  const errorAttributes = (field: InquiryField) => ({
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? errorId(field) : undefined,
  });

  function focusFirstError(nextErrors: InquiryFieldErrors) {
    const first = [
      "name",
      "contactMethod",
      "phone",
      "email",
      "locale",
      "intent",
      "privacyAcknowledged",
    ].find((key) => nextErrors[key as InquiryField]);
    if (first)
      requestAnimationFrame(() => {
        const element = formRef.current?.elements.namedItem(first);
        if (element instanceof HTMLElement) element.focus();
      });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || mode === "disabled") return;
    submitting.current = true;
    setState("validating");
    const form = new FormData(event.currentTarget);
    const raw = {
      name: form.get("name"),
      contactMethod,
      ...(contactMethod === "phone"
        ? { phone: form.get("phone") }
        : { email: form.get("email") }),
      locale: form.get("locale"),
      intent: purpose,
      privacyAcknowledged: form.get("privacyAcknowledged") === "on",
      website: form.get("website") ?? "",
      ...(purpose === "course" ? { courseId: approvedCourseId } : {}),
    };
    const controller = new AbortController();
    activeRequest.current = controller;
    const timeout = setTimeout(() => controller.abort(), 10_000);
    let rejectPendingValidation: (() => void) | undefined;
    try {
      // Validation and international telephone metadata are needed only after
      // an explicit submission, rather than on every page's first load.
      const { inquirySchema, safeFieldErrors } = await Promise.race([
        import("@/lib/inquiries/schema"),
        new Promise<never>((_resolve, reject) => {
          rejectPendingValidation = () =>
            reject(new DOMException("Validation cancelled", "AbortError"));
          controller.signal.addEventListener("abort", rejectPendingValidation, {
            once: true,
          });
        }),
      ]);
      if (!mounted.current) return;
      controller.signal.throwIfAborted();
      const parsed = inquirySchema.safeParse(raw);
      if (!parsed.success) {
        const nextErrors = safeFieldErrors(parsed.error);
        setErrors(nextErrors);
        setState("validation-error");
        focusFirstError(nextErrors);
        return;
      }
      setErrors({});
      setState("submitting");
      const result = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
        credentials: "same-origin",
        signal: controller.signal,
      });
      const body = (await result.json()) as {
        ok?: boolean;
        mode?: string;
        code?: string;
        accepted?: boolean;
        fields?: InquiryFieldErrors;
      };
      if (!mounted.current) return;
      if (result.status === 429) {
        setState("rate-limited");
        return;
      }
      if (result.status === 400 && body.code === "validation_error") {
        const nextErrors = Object.fromEntries(
          Object.entries(body.fields ?? {}).filter(([key]) =>
            [
              "name",
              "contactMethod",
              "phone",
              "email",
              "locale",
              "intent",
              "privacyAcknowledged",
            ].includes(key),
          ),
        ) as InquiryFieldErrors;
        setErrors(nextErrors);
        setState("validation-error");
        focusFirstError(nextErrors);
        return;
      }
      if (
        result.ok &&
        body.ok &&
        body.mode === "mock" &&
        body.accepted === false
      ) {
        setState("mock-success");
        formRef.current?.reset();
        setContactMethod("phone");
        setPurpose(inquiryIntentFromSearch(window.location.search, intent));
        return;
      }
      // This form only supports disabled/mock. A future provider UI needs its own preflight.
      setState("delivery-error");
    } catch {
      if (mounted.current) setState("delivery-error");
    } finally {
      clearTimeout(timeout);
      if (rejectPendingValidation)
        controller.signal.removeEventListener("abort", rejectPendingValidation);
      activeRequest.current = null;
      submitting.current = false;
    }
  }

  if (mode === "disabled")
    return <p className="inquiry-disabled">{text.disabled}</p>;
  const statusText =
    state === "mock-success"
      ? text.success
      : state === "accepted"
        ? text.accepted
        : state === "rate-limited"
          ? text.rateLimited
          : state === "delivery-error"
            ? text.deliveryError
            : state === "validation-error"
              ? text.validation
              : state === "submitting" || state === "validating"
                ? text.submitting
                : "";

  return (
    <section className="inquiry-panel" aria-labelledby={`${formId}-title`}>
      <h2 id={`${formId}-title`}>{text.title}</h2>
      <p className="inquiry-mock-note">{text.mock}</p>
      <p>{text.intro}</p>
      <p className="inquiry-required">{text.required}</p>
      <form
        ref={formRef}
        onSubmit={onSubmit}
        method="dialog"
        noValidate
        data-state={state}
      >
        <div className="inquiry-field">
          <label htmlFor={fieldId("name")}>{text.name}</label>
          <input
            id={fieldId("name")}
            name="name"
            type="text"
            autoComplete="name"
            maxLength={100}
            required
            {...errorAttributes("name")}
          />
          {fieldError("name")}
        </div>
        <div className="inquiry-field">
          <label htmlFor={fieldId("contactMethod")}>{text.method}</label>
          <select
            id={fieldId("contactMethod")}
            name="contactMethod"
            value={contactMethod}
            onChange={(event) => {
              setContactMethod(event.target.value as "phone" | "email");
              setErrors({});
            }}
            required
            {...errorAttributes("contactMethod")}
          >
            <option value="phone">{text.phone}</option>
            <option value="email">{text.email}</option>
          </select>
          {fieldError("contactMethod")}
        </div>
        {contactMethod === "phone" ? (
          <div className="inquiry-field">
            <label htmlFor={fieldId("phone")}>{text.phone}</label>
            <input
              id={fieldId("phone")}
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={40}
              required
              {...errorAttributes("phone")}
              aria-describedby={[
                `${fieldId("phone")}-hint`,
                ...(errors.phone ? [errorId("phone")] : []),
              ].join(" ")}
            />
            <span className="inquiry-hint" id={`${fieldId("phone")}-hint`}>
              {text.phoneHint}
            </span>
            {fieldError("phone")}
          </div>
        ) : (
          <div className="inquiry-field">
            <label htmlFor={fieldId("email")}>{text.email}</label>
            <input
              id={fieldId("email")}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              maxLength={254}
              required
              {...errorAttributes("email")}
            />
            {fieldError("email")}
          </div>
        )}
        <div className="inquiry-field">
          <label htmlFor={fieldId("locale")}>{text.language}</label>
          <select
            id={fieldId("locale")}
            name="locale"
            defaultValue={locale}
            required
            {...errorAttributes("locale")}
          >
            <option value="bg">{languageNames.bg}</option>
            <option value="ru">{languageNames.ru}</option>
            <option value="en">{languageNames.en}</option>
            <option value="fr">{languageNames.fr}</option>
          </select>
          {fieldError("locale")}
        </div>
        <div className="inquiry-field inquiry-span">
          <label htmlFor={fieldId("intent")}>{text.intent}</label>
          <select
            id={fieldId("intent")}
            name="intent"
            value={purpose}
            onChange={(event) =>
              setPurpose(event.target.value as InquiryIntent)
            }
            required
            {...errorAttributes("intent")}
          >
            <option value="patient">{text.patient}</option>
            <option value="course">{text.course}</option>
            <option value="event">{text.event}</option>
          </select>
          {fieldError("intent")}
        </div>
        <div className="inquiry-honeypot" aria-hidden="true">
          <label htmlFor={fieldId("website")}>{text.website}</label>
          <input
            id={fieldId("website")}
            name="website"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>
        <div className="inquiry-checkbox inquiry-span">
          <label htmlFor={fieldId("privacyAcknowledged")}>
            <input
              type="checkbox"
              name="privacyAcknowledged"
              id={fieldId("privacyAcknowledged")}
              required
              {...errorAttributes("privacyAcknowledged")}
            />
            <span>
              {text.privacy}{" "}
              <a href={`/${locale}/privacy`}>{text.privacyLink}</a>
            </span>
          </label>
          {fieldError("privacyAcknowledged")}
        </div>
        <div className="inquiry-span">
          <button
            className="inquiry-submit"
            type="submit"
            disabled={state === "submitting" || state === "validating"}
          >
            {state === "submitting" || state === "validating"
              ? text.submitting
              : text.submit}
          </button>
        </div>
        <p
          className={`inquiry-status inquiry-span${state === "delivery-error" || state === "rate-limited" || state === "validation-error" ? " inquiry-error" : ""}`}
          aria-live="polite"
          aria-atomic="true"
          role="status"
        >
          {statusText}
        </p>
      </form>
    </section>
  );
}
