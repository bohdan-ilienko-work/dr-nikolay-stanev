import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
const dev = process.env.NODE_ENV !== "production";
// Next.js hydration and the consent-aware theme bootstrap require inline scripts.
// Use a nonce/hash policy after hosting selection; do not add third-party wildcards.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self'${dev ? " ws: wss:" : ""}`,
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");
const config: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  experimental: { globalNotFound: true },
  poweredByHeader: false,
  skipTrailingSlashRedirect: true,
  images: { remotePatterns: [] },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          { key: "Content-Security-Policy", value: csp },
          ...(process.env.INDEXING_ENABLED !== "true"
            ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]
            : []),
        ],
      },
    ];
  },
};
export default createNextIntlPlugin("./src/i18n/request.ts")(config);
