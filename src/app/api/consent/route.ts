import {
  allowConsentLog,
  consentDecisionSchema,
  MockConsentLogStore,
} from "@/lib/consent/log";

export const dynamic = "force-dynamic";
const store = new MockConsentLogStore();
const headers = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
};

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const url = new URL(request.url);
  const expectedOrigin = `${url.protocol}//${request.headers.get("host") || url.host}`;
  if (
    !origin ||
    origin !== expectedOrigin ||
    request.headers.get("sec-fetch-site") === "cross-site"
  ) {
    return Response.json(
      { error: "ORIGIN_REJECTED" },
      { status: 403, headers },
    );
  }
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return Response.json(
      { error: "INVALID_CONTENT_TYPE" },
      { status: 415, headers },
    );
  if (Number(request.headers.get("content-length")) > 2048)
    return Response.json({ error: "BODY_TOO_LARGE" }, { status: 413, headers });
  try {
    const body = await request.text();
    if (new TextEncoder().encode(body).byteLength > 2048)
      return Response.json(
        { error: "BODY_TOO_LARGE" },
        { status: 413, headers },
      );
    const parsed = consentDecisionSchema.safeParse(JSON.parse(body));
    if (!parsed.success)
      return Response.json(
        { error: "INVALID_CONSENT" },
        { status: 400, headers },
      );
    if (!allowConsentLog(parsed.data.consentId))
      return Response.json(
        { error: "RATE_LIMITED" },
        { status: 429, headers: { ...headers, "Retry-After": "60" } },
      );
    const result = await store.append({
      ...parsed.data,
      serverTime: new Date().toISOString(),
    });
    return Response.json(
      { accepted: result.accepted, mode: result.mode },
      { headers },
    );
  } catch {
    return Response.json(
      { error: "INVALID_CONSENT" },
      { status: 400, headers },
    );
  }
}
