import posthog from "posthog-js"

import { readTrackedEvent } from "lib/analytics"
import { env } from "./env.mjs"

// Audience measurement only: no cookie, nothing in browser storage, no session replay. This keeps
// it within the CNIL consent exemption, so the site shows no banner. Requests go through the
// /ingest proxy in next.config.ts, which ad blockers let through. The token targets the PostHog
// project "voidcorp.io" (id 401056, organization Void Corp, EU region).
if (env.NEXT_PUBLIC_POSTHOG_KEY !== undefined) {
  posthog.init(env.NEXT_PUBLIC_POSTHOG_KEY, {
    api_host: "/ingest",
    ui_host: "https://eu.posthog.com",
    defaults: "2026-08-30",
    cookieless_mode: "always",
    persistence: "memory",
    disable_session_recording: true,
  })

  // One listener for every click event declared with trackEvent() in lib/analytics.ts.
  document.addEventListener(
    "click",
    (event) => {
      if (!(event.target instanceof Element)) return
      const tracked = readTrackedEvent(event.target)
      if (tracked !== null) posthog.capture(tracked.name, tracked.properties)
    },
    { capture: true }
  )
}
