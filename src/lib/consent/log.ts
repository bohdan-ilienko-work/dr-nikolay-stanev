import { z } from "zod";
import { POLICY_VERSION, UI_VERSION } from "./registry";

export const consentDecisionSchema = z
  .object({
    consentId: z.string().uuid(),
    policyVersion: z.literal(POLICY_VERSION),
    uiVersion: z.literal(UI_VERSION),
    locale: z.enum(["bg", "ru", "en", "fr"]),
    categories: z
      .object({
        necessary: z.literal(true),
        preferences: z.boolean(),
        analytics: z.boolean(),
      })
      .strict(),
    action: z.enum(["accept", "reject", "update", "withdraw"]),
  })
  .strict();

export type ConsentDecision = z.infer<typeof consentDecisionSchema>;
export type ConsentLogRecord = ConsentDecision & { serverTime: string };

export interface ConsentLogStore {
  append(
    record: ConsentLogRecord,
  ): Promise<{ accepted: boolean; mode: "mock" | "provider" }>;
}

// The local transport intentionally retains no records. A future provider must define
// access controls and retention before it is allowed to satisfy the GA4 release gate.
export class MockConsentLogStore implements ConsentLogStore {
  async append(record: ConsentLogRecord) {
    void record;
    return { accepted: true, mode: "mock" as const };
  }
}

const windows = new Map<string, { startsAt: number; count: number }>();
export function allowConsentLog(consentId: string, now = Date.now()): boolean {
  for (const [key, entry] of windows)
    if (now - entry.startsAt > 60_000) windows.delete(key);
  const key = consentId;
  const entry = windows.get(key);
  if (!entry) {
    if (windows.size >= 1000) return false;
    windows.set(key, { startsAt: now, count: 1 });
    return true;
  }
  entry.count += 1;
  return entry.count <= 20;
}
