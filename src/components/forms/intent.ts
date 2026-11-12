import type { InquiryIntent } from "@/lib/inquiries/schema";

/** Read only the non-sensitive, whitelisted enquiry purpose from a query string. */
export function inquiryIntentFromSearch(
  search: string,
  fallback: InquiryIntent = "patient",
): InquiryIntent {
  const value = new URLSearchParams(search).get("intent");
  return value === "course" || value === "event" || value === "patient"
    ? value
    : fallback;
}
