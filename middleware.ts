import createMiddleware from "next-intl/middleware"
import { routing } from "./routing"

export default createMiddleware(routing)

export const config = {
  // Exclude api, the PostHog proxy, Next internals, Vercel internals and files with an extension.
  matcher: ["/((?!api|ingest|_next|_vercel|.*\\..*).*)"],
}
