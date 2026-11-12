import { describe, expect, it, vi } from "vitest";
import { inquirySchema, normalizePhone } from "../../src/lib/inquiries/schema";
import { createInquiryHandler } from "../../src/lib/inquiries/handler";
import { createInquiryLimiter } from "../../src/lib/inquiries/limiter";
import type { InquiryTransport } from "../../src/lib/inquiries/transport";
import { inquiryIntentFromSearch } from "../../src/components/forms/intent";

// All contact values here are synthetic test fixtures and are never snapshot.
const valid = () => ({
  name: "  Élise Martin  ",
  contactMethod: "phone",
  phone: "+1 202 555 0123",
  locale: "fr",
  intent: "patient",
  privacyAcknowledged: true,
  website: "",
});
const request = (body: unknown, headers: Record<string, string> = {}) =>
  new Request("http://localhost:3000/api/inquiries", {
    method: "POST",
    headers: {
      origin: "http://localhost:3000",
      "content-type": "application/json",
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
const mockHandler = () =>
  createInquiryHandler({
    getMode: () => "mock",
    limiter: createInquiryLimiter(100),
  });

describe("inquiry purpose URL handling", () => {
  it("accepts only the three whitelisted purposes and defaults safely", () => {
    expect(inquiryIntentFromSearch("?intent=course")).toBe("course");
    expect(inquiryIntentFromSearch("?intent=event")).toBe("event");
    expect(inquiryIntentFromSearch("?intent=patient")).toBe("patient");
    expect(inquiryIntentFromSearch("?intent=diagnosis")).toBe("patient");
    expect(inquiryIntentFromSearch("?intent=%3Cscript%3E")).toBe("patient");
    expect(inquiryIntentFromSearch("")).toBe("patient");
  });
  it("ignores other parameters and never returns free text or contact information", () => {
    expect(
      inquiryIntentFromSearch(
        "?name=unrequested&email=person%40example.test&intent=course",
      ),
    ).toBe("course");
    expect(
      inquiryIntentFromSearch("?phone=unrequested&intent=unrequested"),
    ).toBe("patient");
  });
});

describe("inquiry schema", () => {
  it("trims a Unicode name and normalises international telephone formatting", () => {
    const result = inquirySchema.parse(valid());
    expect(result.name).toBe("Élise Martin");
    expect("phone" in result && result.phone).toBe("+12025550123");
    expect(result).not.toHaveProperty("website");
  });
  it("supports 00 international prefix but rejects ambiguous local and impossible numbers", () => {
    expect(normalizePhone("001 202 555 0123")).toBe("+12025550123");
    expect(normalizePhone("2025550123")).toBeNull();
    expect(normalizePhone("+111")).toBeNull();
  });
  it.each(["", " ".repeat(10), "x".repeat(101), "Bad\u0000Name"])(
    "rejects missing, oversized, or control-character names",
    (name) => {
      expect(inquirySchema.safeParse({ ...valid(), name }).success).toBe(false);
    },
  );
  it("requires explicit acknowledgement and rejects unknown medical/free-text fields", () => {
    expect(
      inquirySchema.safeParse({ ...valid(), privacyAcknowledged: false })
        .success,
    ).toBe(false);
    expect(
      inquirySchema.safeParse({ ...valid(), diagnosis: "unrequested field" })
        .success,
    ).toBe(false);
  });
  it.each(["phone", "email"] as const)(
    "reports the invalid %s and unchecked privacy together",
    (method) => {
      const result = inquirySchema.safeParse({
        ...valid(),
        contactMethod: method,
        [method]: "invalid",
        privacyAcknowledged: false,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        const fields = result.error.issues.map((issue) => issue.path[0]);
        expect(fields).toContain(method);
        expect(fields).toContain("privacyAcknowledged");
      }
    },
  );
  it("validates only the selected contact and discards the other contact", () => {
    const parsed = inquirySchema.parse({
      ...valid(),
      contactMethod: "email",
      email: "person@example.test",
      phone: "unused",
    });
    expect("email" in parsed && parsed.email).toBe("person@example.test");
    expect(parsed).not.toHaveProperty("phone");
    expect(
      inquirySchema.safeParse({
        ...valid(),
        contactMethod: "email",
        email: "invalid",
      }).success,
    ).toBe(false);
  });
  it("allows only the known course and only for course intent", () => {
    expect(
      inquirySchema.safeParse({
        ...valid(),
        intent: "course",
        courseId: "broken-instrument-removal",
      }).success,
    ).toBe(true);
    expect(
      inquirySchema.safeParse({
        ...valid(),
        courseId: "broken-instrument-removal",
      }).success,
    ).toBe(false);
    expect(
      inquirySchema.safeParse({
        ...valid(),
        intent: "course",
        courseId: "unknown",
      }).success,
    ).toBe(false);
  });
  it("rejects filled honeypots and unknown languages or intents", () => {
    expect(
      inquirySchema.safeParse({ ...valid(), website: "spam" }).success,
    ).toBe(false);
    expect(inquirySchema.safeParse({ ...valid(), locale: "de" }).success).toBe(
      false,
    );
    expect(
      inquirySchema.safeParse({ ...valid(), intent: "diagnosis" }).success,
    ).toBe(false);
  });
});

describe("inquiry API", () => {
  it("returns explicit mock success without claiming delivery or echoing contact details", async () => {
    const result = await mockHandler()(request(valid()));
    expect(result.status).toBe(200);
    expect(await result.json()).toEqual({
      ok: true,
      mode: "mock",
      accepted: false,
      code: "mock_success",
    });
    expect(result.headers.get("cache-control")).toBe("no-store");
  });
  it("disabled transport returns 503 and cannot claim acceptance", async () => {
    const result = await createInquiryHandler({ getMode: () => "disabled" })(
      request(valid()),
    );
    expect(result.status).toBe(503);
    expect((await result.json()).code).toBe("delivery_disabled");
  });
  it("unconfigured provider remains blocked", async () => {
    const result = await createInquiryHandler({ getMode: () => "provider" })(
      request(valid()),
    );
    expect(result.status).toBe(503);
    expect((await result.json()).code).toBe("delivery_unavailable");
  });
  it("rejects absent or cross-site origin and forged fetch-site headers", async () => {
    const handler = mockHandler();
    expect(
      (await handler(request(valid(), { origin: "https://attacker.example" })))
        .status,
    ).toBe(403);
    expect(
      (await handler(request(valid(), { "sec-fetch-site": "cross-site" })))
        .status,
    ).toBe(403);
    const req = request(valid());
    req.headers.delete("origin");
    expect((await handler(req)).status).toBe(403);
  });
  it("compares the validated incoming Host when Next dev normalises Request.url", async () => {
    const handler = mockHandler();
    const result = await handler(
      request(valid(), {
        host: "127.0.0.1:3002",
        origin: "http://127.0.0.1:3002",
      }),
    );
    expect(result.status).toBe(200);
    expect(
      (
        await handler(
          request(valid(), {
            host: "127.0.0.1:3002",
            origin: "http://localhost:3000",
          }),
        )
      ).status,
    ).toBe(403);
  });
  it("rejects malformed, user-info and path-bearing incoming Host headers", async () => {
    const handler = mockHandler();
    for (const host of [
      "user@localhost:3000",
      "localhost:3000/path",
      "localhost:3000?query=1",
      "localhost:999999",
    ]) {
      expect((await handler(request(valid(), { host }))).status).toBe(403);
    }
  });
  it("rejects malformed JSON and non-JSON requests", async () => {
    const handler = mockHandler();
    expect((await handler(request("{"))).status).toBe(400);
    expect(
      (await handler(request(valid(), { "content-type": "text/plain" })))
        .status,
    ).toBe(400);
  });
  it("enforces the 8 KB cap with and without a content-length header", async () => {
    const handler = mockHandler();
    const oversized = await handler(
      request(JSON.stringify(valid()) + " ".repeat(8193)),
    );
    expect(oversized.status).toBe(400);
    expect((await oversized.json()).code).toBe("invalid_body");
    expect(
      (await handler(request(valid(), { "content-length": "9999" }))).status,
    ).toBe(400);
  });
  it("returns safe field codes without raw values or Zod diagnostics", async () => {
    const result = await mockHandler()(
      request({ ...valid(), phone: "confidential-invalid-number" }),
    );
    const text = await result.text();
    expect(result.status).toBe(400);
    expect(JSON.parse(text)).toEqual({
      ok: false,
      code: "validation_error",
      fields: { phone: "invalid" },
    });
    expect(text).not.toContain("confidential");
    expect(text).not.toContain("stack");
  });
  it("applies rate limits and returns Retry-After", async () => {
    const handler = createInquiryHandler({
      getMode: () => "mock",
      limiter: createInquiryLimiter(1),
    });
    expect((await handler(request(valid()))).status).toBe(200);
    const limited = await handler(request(valid()));
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get("retry-after"))).toBeGreaterThan(0);
  });
  it("expires rate-limit windows", () => {
    let time = 0;
    const limiter = createInquiryLimiter(1, 1000, () => time);
    expect(limiter.check("client").allowed).toBe(true);
    expect(limiter.check("client").allowed).toBe(false);
    time = 1001;
    expect(limiter.check("client").allowed).toBe(true);
  });
  it("maps provider failures to safe 503 without logging or reflecting failures", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    const broken: InquiryTransport = {
      deliver: async () => {
        throw new Error("secret transport failure");
      },
    };
    const result = await createInquiryHandler({
      getMode: () => "provider",
      getTransport: () => broken,
    })(request(valid()));
    expect(result.status).toBe(503);
    expect(await result.text()).not.toContain("secret");
    expect(errorSpy).not.toHaveBeenCalled();
    expect(logSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
    logSpy.mockRestore();
  });
  it("times out a stalled provider and aborts the transport", async () => {
    let signal: AbortSignal | undefined;
    const stalled: InquiryTransport = {
      deliver: async (_data, abortSignal) => {
        signal = abortSignal;
        return await new Promise(() => {});
      },
    };
    const result = await createInquiryHandler({
      getMode: () => "provider",
      getTransport: () => stalled,
      timeoutMs: 10,
    })(request(valid()));
    expect(result.status).toBe(503);
    expect(signal?.aborted).toBe(true);
  });
});
