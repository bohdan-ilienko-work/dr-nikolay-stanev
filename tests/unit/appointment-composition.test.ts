import { describe, expect, it, vi } from "vitest";
import {
  appointmentIntent,
  compositionSchema,
  draftMailto,
  draftTemplate,
  validRecipient,
} from "@/lib/appointment/composition";
import { appointmentMessages } from "@/components/appointment/messages";
import { pauseAppointmentAnalytics } from "@/lib/appointment/analytics-gate";

const input = {
  name: "  Élodie D’A\u0301ngelo  ",
  contactMethod: "phone",
  phone: "+1 (202) 555-0123",
  communicationLocale: "fr",
  intent: "patient",
  reason: "Please contact me.\r\nThank you.",
  privacyAcknowledged: true,
};

describe("appointment draft validation", () => {
  it("normalizes Unicode and international numbers while keeping only the selected contact", () => {
    const draft = compositionSchema.parse({
      ...input,
      email: "unused@example.test",
    });
    expect(draft.name).toBe(input.name.trim().normalize("NFC"));
    expect(draft).toMatchObject({
      contactMethod: "phone",
      phone: "+12025550123",
      reason: "Please contact me.\nThank you.",
    });
    expect(draft).not.toHaveProperty("email");
  });

  it("accepts email contact without a telephone and rejects arbitrary purposes or extra fields", () => {
    const draft = compositionSchema.parse({
      ...input,
      contactMethod: "email",
      email: "  patient@example.test  ",
      phone: undefined,
      reason: "",
    });
    expect(draft).toMatchObject({
      contactMethod: "email",
      email: "patient@example.test",
    });
    expect(draft).not.toHaveProperty("phone");
    expect(
      compositionSchema.safeParse({ ...input, intent: "diagnosis" }).success,
    ).toBe(false);
    expect(
      compositionSchema.safeParse({
        ...input,
        doctorEmail: "invented@example.test",
      }).success,
    ).toBe(false);
  });

  it("accepts an empty optional email and omits its label from every localized draft", () => {
    for (const email of [undefined, "", "   "]) {
      const draft = compositionSchema.parse({
        ...input,
        contactMethod: "email",
        email,
        phone: undefined,
      });
      expect(draft.contactMethod).toBe("email");
      expect(draft).not.toHaveProperty("phone");
      for (const locale of ["bg", "ru", "en", "fr"] as const) {
        const body = draftTemplate(locale, draft).body;
        expect(body).not.toContain(
          `${appointmentMessages[locale].templateEmail}:`,
        );
        expect(body).not.toContain("undefined");
        expect(
          new URL(draftMailto("doctor@example.test", locale, draft)).protocol,
        ).toBe("mailto:");
      }
    }
    expect(
      compositionSchema.safeParse({
        ...input,
        contactMethod: "email",
        email: "not-an-email",
      }).success,
    ).toBe(false);
  });

  it("requires the unchecked privacy acknowledgement and enforces short optional notes", () => {
    expect(
      compositionSchema.safeParse({ ...input, privacyAcknowledged: false })
        .success,
    ).toBe(false);
    expect(
      compositionSchema.safeParse({ ...input, reason: "a".repeat(500) })
        .success,
    ).toBe(true);
    expect(
      compositionSchema.safeParse({ ...input, reason: "a".repeat(501) })
        .success,
    ).toBe(false);
    expect(
      compositionSchema.safeParse({ ...input, reason: undefined }).success,
    ).toBe(true);
    expect(
      compositionSchema.safeParse({ ...input, name: "a".repeat(101) }).success,
    ).toBe(false);
  });

  it("reports contact and privacy errors together so focus can reach the first invalid contact", () => {
    for (const contact of [
      { contactMethod: "phone", phone: "123", field: "phone" },
      { contactMethod: "email", email: "not-an-address", field: "email" },
    ]) {
      const result = compositionSchema.safeParse({
        ...input,
        contactMethod: contact.contactMethod,
        ...(contact.contactMethod === "phone"
          ? { phone: contact.phone }
          : { email: contact.email }),
        privacyAcknowledged: false,
      });
      expect(result.success).toBe(false);
      if (!result.success)
        expect(result.error.issues.map((issue) => issue.path[0])).toEqual(
          expect.arrayContaining([contact.field, "privacyAcknowledged"]),
        );
    }
  });

  it("rejects header-style injection in a name or contact address", () => {
    expect(
      compositionSchema.safeParse({
        ...input,
        name: "Patient\r\nBcc: other@example.test",
      }).success,
    ).toBe(false);
    expect(
      compositionSchema.safeParse({
        ...input,
        contactMethod: "email",
        email: "person@example.test\r\nBcc: other@example.test",
      }).success,
    ).toBe(false);
    expect(
      validRecipient("doctor@example.test?bcc=other@example.test"),
    ).toBeNull();
    expect(
      validRecipient("doctor@example.test\r\nBcc: other@example.test"),
    ).toBeNull();
  });
});

describe("manual email handoff", () => {
  it("suspends application events and hard-disables a simulated loaded SDK before editing", () => {
    const adapter = { loaded: true, suspend: vi.fn() };
    const target: Record<string, unknown> = { "ga-disable-G-TEST1234": false };
    pauseAppointmentAnalytics(adapter, "G-TEST1234", target);
    expect(adapter.suspend).toHaveBeenCalledOnce();
    expect(target["ga-disable-G-TEST1234"]).toBe(true);
  });
  it("creates a local mailto draft with two encoded parameters, never an HTTP submission URL", () => {
    const reason =
      "A short note.\n&bcc=other@example.test\n<img src=x onerror=alert(1)>";
    const draft = compositionSchema.parse({ ...input, reason });
    const target = new URL(draftMailto("doctor@example.test", "en", draft));
    expect(target.protocol).toBe("mailto:");
    expect(target.pathname).toBe("doctor@example.test");
    expect([...target.searchParams.keys()]).toEqual(["subject", "body"]);
    expect(target.searchParams.get("subject")).toBe(
      appointmentMessages.en.subjectPatient,
    );
    expect(target.searchParams.get("body")).toContain(reason);
    expect(target.searchParams.has("bcc")).toBe(false);
  });

  it("leaves an unknown recipient empty instead of substituting a contact", () => {
    const draft = compositionSchema.parse(input);
    expect(draftMailto(null, "en", draft)).toMatch(/^mailto:\?subject=/);
    expect(draftMailto("not-an-email", "en", draft)).toMatch(
      /^mailto:\?subject=/,
    );
    expect(validRecipient(null)).toBeNull();
  });

  it("has complete translated copy and different localized subjects in all four languages", () => {
    const reference = Object.keys(appointmentMessages.en).sort();
    const subjects = new Set<string>();
    for (const locale of ["bg", "ru", "en", "fr"] as const) {
      const copy = appointmentMessages[locale];
      expect(Object.keys(copy).sort()).toEqual(reference);
      expect(Object.values(copy).every((value) => Boolean(value.trim()))).toBe(
        true,
      );
      const template = draftTemplate(
        locale,
        compositionSchema.parse({ ...input, intent: "course" }),
      );
      expect(template.body.startsWith(copy.templateIntro)).toBe(true);
      expect(template.body).toContain(`${copy.templateLocale}: Français`);
      expect(template.body).toContain(`${copy.templateIntent}: ${copy.course}`);
      subjects.add(template.subject);
    }
    expect(subjects.size).toBe(4);
  });

  it("does not call a network transport while preparing a draft", () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    try {
      draftMailto("doctor@example.test", "ru", compositionSchema.parse(input));
      expect(fetch).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("only recognises course and event context from navigation", () => {
    expect(appointmentIntent("course")).toBe("course");
    expect(appointmentIntent("event")).toBe("event");
    expect(appointmentIntent("private-diagnosis")).toBe("patient");
    expect(appointmentIntent(null)).toBe("patient");
  });
});
