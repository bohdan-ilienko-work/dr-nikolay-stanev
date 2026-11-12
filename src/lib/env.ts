export type SiteConfig = {
  origin: string;
  indexing: boolean;
  contentMode: "preview" | "public";
  inquiryMode: "disabled" | "mock" | "provider";
};
export function readConfig(env: NodeJS.ProcessEnv = process.env): SiteConfig {
  const raw = env.SITE_URL || "http://localhost:3000";
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("SITE_URL must be an absolute origin");
  }
  if (
    url.pathname !== "/" ||
    url.search ||
    url.hash ||
    url.username ||
    url.password
  )
    throw new Error("SITE_URL must contain only an origin");
  const indexing = env.INDEXING_ENABLED === "true";
  if (
    indexing &&
    (url.protocol !== "https:" ||
      /^(localhost|127\.|\[::1\])/.test(url.hostname))
  )
    throw new Error("Indexing requires a public HTTPS origin");
  const contentMode = env.CONTENT_MODE === "public" ? "public" : "preview";
  if (indexing && contentMode !== "public")
    throw new Error("Indexing requires public content mode");
  const inquiryMode =
    env.INQUIRY_TRANSPORT === "mock"
      ? "mock"
      : env.INQUIRY_TRANSPORT === "provider"
        ? "provider"
        : "disabled";
  return { origin: url.origin, indexing, contentMode, inquiryMode };
}
