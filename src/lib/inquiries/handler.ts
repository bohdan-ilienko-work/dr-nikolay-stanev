import { createHmac, randomBytes } from "node:crypto";
import { createInquiryLimiter, type InquiryLimiter } from "./limiter";
import { inquirySchema, safeFieldErrors } from "./schema";
import {
  readInquiryMode,
  selectInquiryTransport,
  type InquiryTransport,
  type InquiryTransportMode,
} from "./transport";

const MAX_BODY_BYTES = 8192;
const limiterKey = randomBytes(32);
const defaultLimiter = createInquiryLimiter();

function response(
  body: unknown,
  status: number,
  extraHeaders: Record<string, string> = {},
) {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders,
    },
  });
}

async function readBoundedJson(request: Request): Promise<unknown> {
  const contentLength = request.headers.get("content-length");
  if (
    contentLength &&
    (!/^\d+$/.test(contentLength) || Number(contentLength) > MAX_BODY_BYTES)
  )
    throw new Error("invalid_body");
  if (!request.body) throw new Error("invalid_body");
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > MAX_BODY_BYTES) {
        await reader.cancel();
        throw new Error("invalid_body");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}

/** Next dev may normalise Request.url to localhost; the browser's Host remains authoritative. */
export function isSameOriginInquiry(request: Request): boolean {
  try {
    const requestUrl = new URL(request.url);
    const host = request.headers.get("host") || requestUrl.host;
    if (!/^(?:\[[a-f\d:]+\]|[a-z\d.-]+)(?::\d{1,5})?$/i.test(host))
      return false;
    const expected = new URL(`${requestUrl.protocol}//${host}`).origin;
    const origin = request.headers.get("origin");
    const fetchSite = request.headers.get("sec-fetch-site");
    return Boolean(
      origin &&
      origin === expected &&
      (!fetchSite || fetchSite === "same-origin" || fetchSite === "none"),
    );
  } catch {
    return false;
  }
}

export function createInquiryHandler(
  options: {
    getMode?: () => InquiryTransportMode;
    limiter?: InquiryLimiter;
    getTransport?: (mode: InquiryTransportMode) => InquiryTransport | null;
    timeoutMs?: number;
  } = {},
) {
  return async function handleInquiry(request: Request): Promise<Response> {
    if (!isSameOriginInquiry(request)) {
      return response({ ok: false, code: "origin_rejected" }, 403);
    }
    if (
      request.headers
        .get("content-type")
        ?.split(";")[0]
        .trim()
        .toLowerCase() !== "application/json"
    ) {
      return response({ ok: false, code: "invalid_body" }, 400);
    }
    // A keyed digest keeps the transient limiter from retaining a raw IP address.
    const clientKey = createHmac("sha256", limiterKey)
      .update(
        request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local",
      )
      .digest("hex");
    const limit = (options.limiter ?? defaultLimiter).check(clientKey);
    if (!limit.allowed)
      return response({ ok: false, code: "rate_limited" }, 429, {
        "Retry-After": String(limit.retryAfterSeconds),
      });
    let raw: unknown;
    try {
      raw = await readBoundedJson(request);
    } catch {
      return response({ ok: false, code: "invalid_body" }, 400);
    }
    const parsed = inquirySchema.safeParse(raw);
    if (!parsed.success)
      return response(
        {
          ok: false,
          code: "validation_error",
          fields: safeFieldErrors(parsed.error),
        },
        400,
      );
    const mode = (options.getMode ?? readInquiryMode)();
    if (mode === "disabled")
      return response(
        { ok: false, code: "delivery_disabled", mode: "disabled" },
        503,
      );
    // Real transports cannot be enabled by setting an environment variable alone.
    const transport = (options.getTransport ?? selectInquiryTransport)(mode);
    if (!transport)
      return response({ ok: false, code: "delivery_unavailable" }, 503);
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const result = await Promise.race([
        transport.deliver(parsed.data, controller.signal),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => {
            controller.abort();
            reject(new Error("transport_timeout"));
          }, options.timeoutMs ?? 10_000);
        }),
      ]);
      if (result.mode === "mock")
        return response(
          { ok: true, mode: "mock", accepted: false, code: "mock_success" },
          200,
        );
      if (result.mode === "provider" && result.accepted)
        return response(
          { ok: true, mode: "provider", accepted: true, code: "accepted" },
          202,
        );
      return response({ ok: false, code: "delivery_unavailable" }, 503);
    } catch {
      return response({ ok: false, code: "delivery_unavailable" }, 503);
    } finally {
      if (timer) clearTimeout(timer);
    }
  };
}

export const handleInquiry = createInquiryHandler();
