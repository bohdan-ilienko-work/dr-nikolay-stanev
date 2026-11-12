import { z } from "zod";
import { normalizePhone } from "@/lib/inquiries/schema";

z.config({ jitless: true });

export const appointmentIntents = ["patient", "course", "event"] as const;
export type AppointmentIntent = (typeof appointmentIntents)[number];
export type ComposerField =
  | "name"
  | "contactMethod"
  | "phone"
  | "email"
  | "communicationLocale"
  | "intent"
  | "reason"
  | "privacyAcknowledged";
export type ComposerErrors = Partial<Record<ComposerField, true>>;
const optionalContact = z.string().trim().max(254).optional();

export const compositionSchema = z
  .object({
    name: z
      .string()
      .trim()
      .normalize("NFC")
      .min(1)
      .max(100)
      .refine((value) => !/[\u0000-\u001f\u007f]/u.test(value)),
    contactMethod: z.enum(["phone", "email"]),
    phone: optionalContact,
    email: optionalContact,
    communicationLocale: z.enum(["bg", "ru", "en", "fr"]),
    intent: z.enum(appointmentIntents),
    reason: z
      .string()
      .trim()
      .normalize("NFC")
      .max(500)
      .refine(
        (value) =>
          !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(value),
      )
      .optional(),
    privacyAcknowledged: z.boolean().refine((value) => value === true),
  })
  .strict()
  .superRefine((data, context) => {
    if (data.contactMethod === "phone" && !normalizePhone(data.phone || ""))
      context.addIssue({
        code: "custom",
        path: ["phone"],
        message: "invalid_phone",
      });
    if (
      data.contactMethod === "email" &&
      Boolean(data.email) &&
      !z.email().max(254).safeParse(data.email).success
    )
      context.addIssue({
        code: "custom",
        path: ["email"],
        message: "invalid_email",
      });
  })
  .transform((data) => ({
    name: data.name,
    ...(data.contactMethod === "phone"
      ? { contactMethod: "phone" as const, phone: normalizePhone(data.phone!)! }
      : { contactMethod: "email" as const, email: data.email?.trim() || "" }),
    communicationLocale: data.communicationLocale,
    intent: data.intent,
    reason: (data.reason || "").replace(/\r\n?/g, "\n"),
    privacyAcknowledged: true as const,
  }));
export type AppointmentDraft = z.output<typeof compositionSchema>;

export function compositionErrors(error: z.ZodError): ComposerErrors {
  const allowed = [
    "name",
    "contactMethod",
    "phone",
    "email",
    "communicationLocale",
    "intent",
    "reason",
    "privacyAcknowledged",
  ];
  return Object.fromEntries(
    error.issues
      .filter((issue) => allowed.includes(String(issue.path[0])))
      .map((issue) => [issue.path[0], true]),
  );
}

export {
  appointmentIntent,
  validRecipient,
  draftTemplate,
  draftMailto,
} from "./draft";
