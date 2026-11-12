import { languageNames } from "@/messages/language";
import type { Locale } from "@/content/routes";
import type { AppointmentDraft, AppointmentIntent } from "./composition";
import { appointmentMessages } from "@/components/appointment/messages";

export function appointmentIntent(
  value: string | null | undefined,
): AppointmentIntent {
  return value === "course" || value === "event" ? value : "patient";
}

export function validRecipient(value?: string | null): string | null {
  const email = value?.trim();
  if (!email || email.length > 254 || /[\s\u0000-\u001f\u007f]/u.test(email))
    return null;
  const pattern =
    /^(?!\.)(?!.*\.\.)[a-z\d_'+.-]+@[a-z\d](?:[a-z\d-]*[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]*[a-z\d])?)+$/i;
  return pattern.test(email) ? email : null;
}

export function draftTemplate(
  locale: Locale,
  draft: AppointmentDraft,
): { subject: string; body: string } {
  const copy = appointmentMessages[locale];
  const language = languageNames[draft.communicationLocale];
  const subject =
    draft.intent === "course"
      ? copy.subjectCourse
      : draft.intent === "event"
        ? copy.subjectEvent
        : copy.subjectPatient;
  const contact =
    draft.contactMethod === "phone"
      ? [`${copy.templatePhone}: ${draft.phone}`]
      : draft.email?.trim()
        ? [`${copy.templateEmail}: ${draft.email}`]
        : [];
  return {
    subject,
    body: [
      copy.templateIntro,
      "",
      `${copy.templateName}: ${draft.name}`,
      ...contact,
      `${copy.templateLocale}: ${language}`,
      `${copy.templateIntent}: ${copy[draft.intent]}`,
      ...(draft.reason ? ["", `${copy.templateReason}:`, draft.reason] : []),
      "",
      copy.templateClosing,
    ].join("\n"),
  };
}

export function draftMailto(
  recipient: string | null | undefined,
  locale: Locale,
  draft: AppointmentDraft,
): string {
  const template = draftTemplate(locale, draft);
  return `mailto:${validRecipient(recipient) || ""}?subject=${encodeURIComponent(template.subject)}&body=${encodeURIComponent(template.body)}`;
}
