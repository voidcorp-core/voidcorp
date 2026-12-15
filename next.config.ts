import withBundleAnalyzer from "@next/bundle-analyzer"
import { type NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"

import { env } from "./env.mjs"

const withNextIntl = createNextIntlPlugin("./i18n.ts")

// PostHog reverse proxy (EU region): the browser only calls voidcorp.io/ingest, which ad blockers
// let through. Assets first, then everything else.
const POSTHOG_PROXY = [
  { source: "/ingest/static/:path*", destination: "https://eu-assets.i.posthog.com/static/:path*" },
  { source: "/ingest/array/:path*", destination: "https://eu-assets.i.posthog.com/array/:path*" },
  { source: "/ingest/:path*", destination: "https://eu.i.posthog.com/:path*" },
]

const config: NextConfig = {
  reactStrictMode: true,
  // PostHog endpoints end with a slash (/e/, /flags/): a 308 redirect would break them.
  skipTrailingSlashRedirect: true,
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  // factory.voidcorp.io was folded into /projets; the old host keeps working for every inbound link.
  redirects: async () => [
    {
      source: "/:path*",
      has: [{ type: "host", value: "factory.voidcorp.io" }],
      destination: "https://voidcorp.io/projets",
      permanent: true,
    },
  ],
  rewrites: async () => ({
    afterFiles: [
      { source: "/healthz", destination: "/api/health" },
      { source: "/api/healthz", destination: "/api/health" },
      { source: "/health", destination: "/api/health" },
      { source: "/ping", destination: "/api/health" },
      ...POSTHOG_PROXY,
    ],
    fallback: [],
  }),
}

export default withNextIntl(env.ANALYZE ? withBundleAnalyzer({ enabled: env.ANALYZE })(config) : config)
