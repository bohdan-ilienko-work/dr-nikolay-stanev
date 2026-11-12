/** Small public form contract, without validation or telephone metadata. */
export const inquiryLocales = ["bg", "ru", "en", "fr"] as const;
export type InquiryLocale = (typeof inquiryLocales)[number];
export const inquiryIntents = ["patient", "course", "event"] as const;
export type InquiryIntent = (typeof inquiryIntents)[number];
export const inquiryFields = [
  "name",
  "contactMethod",
  "phone",
  "email",
  "locale",
  "intent",
  "privacyAcknowledged",
  "courseId",
  "website",
] as const;
export type InquiryField = (typeof inquiryFields)[number];
export type InquiryFieldErrors = Partial<Record<InquiryField, "invalid">>;
export const approvedCourseId = "broken-instrument-removal";
