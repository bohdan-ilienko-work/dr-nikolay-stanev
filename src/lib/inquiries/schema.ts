import { parsePhoneNumberFromString } from "libphonenumber-js/min";
import { z } from "zod";
import {
  approvedCourseId,
  inquiryFields,
  inquiryIntents,
  inquiryLocales,
  type InquiryField,
  type InquiryFieldErrors,
} from "./contract";

export * from "./contract";

// Avoid Zod's optional eval capability probe under the production CSP.
z.config({ jitless: true });

export function normalizePhone(value: string): string | null {
  const input = value.trim().replace(/^00/, "+");
  if (!input.startsWith("+") || input.length > 40) return null;
  const parsed = parsePhoneNumberFromString(input);
  return parsed?.isValid() ? parsed.number : null;
}

const optionalContact = z.string().trim().max(254).optional();

export const inquirySchema = z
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
    locale: z.enum(inquiryLocales),
    intent: z.enum(inquiryIntents),
    // A continuable refinement lets contact validation report its errors in
    // the same submission, even before this checkbox has been selected.
    privacyAcknowledged: z.boolean().refine((value) => value === true),
    courseId: z.literal(approvedCourseId).optional(),
    website: z.string().max(0).optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.contactMethod === "phone" && !normalizePhone(data.phone ?? "")) {
      ctx.addIssue({
        code: "custom",
        path: ["phone"],
        message: "invalid_phone",
      });
    }
    if (
      data.contactMethod === "email" &&
      !z.string().max(254).email().safeParse(data.email).success
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["email"],
        message: "invalid_email",
      });
    }
    if (data.courseId && data.intent !== "course") {
      ctx.addIssue({
        code: "custom",
        path: ["courseId"],
        message: "invalid_course",
      });
    }
  })
  .transform((data) => ({
    name: data.name,
    contactMethod: data.contactMethod,
    ...(data.contactMethod === "phone"
      ? { phone: normalizePhone(data.phone!)! }
      : { email: data.email!.trim() }),
    locale: data.locale,
    intent: data.intent,
    privacyAcknowledged: true as const,
    ...(data.courseId ? { courseId: data.courseId } : {}),
  }));

export type Inquiry = z.output<typeof inquirySchema>;
export type InquiryInput = z.input<typeof inquirySchema>;
export function safeFieldErrors(error: z.ZodError): InquiryFieldErrors {
  const errors: InquiryFieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (
      typeof field === "string" &&
      inquiryFields.includes(field as InquiryField)
    )
      errors[field as InquiryField] = "invalid";
  }
  return errors;
}
