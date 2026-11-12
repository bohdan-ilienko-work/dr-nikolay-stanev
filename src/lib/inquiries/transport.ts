import type { Inquiry } from "./schema";

export type InquiryTransportMode = "disabled" | "mock" | "provider";
export type TransportResult =
  { mode: "mock"; accepted: false } | { mode: "provider"; accepted: true };
export interface InquiryTransport {
  deliver(inquiry: Inquiry, signal: AbortSignal): Promise<TransportResult>;
}

/** Mock intentionally retains no inquiry data and never claims delivery. */
export const mockInquiryTransport: InquiryTransport = {
  async deliver(_inquiry, signal) {
    if (signal.aborted) throw new Error("transport_timeout");
    return { mode: "mock", accepted: false };
  },
};

/** Provider wiring is a future task requiring legal and recipient preflight. */
export function selectInquiryTransport(
  mode: InquiryTransportMode,
): InquiryTransport | null {
  return mode === "mock" ? mockInquiryTransport : null;
}

export function readInquiryMode(
  value = process.env.INQUIRY_TRANSPORT,
): InquiryTransportMode {
  return value === "mock" || value === "provider" ? value : "disabled";
}
