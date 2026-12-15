// Click events, declared once. Elements carry them as `data-event` and `data-event-*` attributes,
// so server components can declare them too; the single click listener in
// instrumentation-client.ts reads them back and sends them to PostHog.

type EventProperties = {
  "cta-projects": Record<string, never>
  "cta-ecosystem": Record<string, never>
  "ecosystem-card": { target: "projects" | "voidedge" | "investments" }
  "project-open": { project: string; placement: "featured" | "list" }
  "language-switch": { locale: string }
  "social-click": { network: "linkedin" | "x" | "github" }
}

export type TrackedEventName = keyof EventProperties

export type TrackedEventAttributes = { "data-event": TrackedEventName } & Record<`data-event-${string}`, string>

export type TrackedEvent = { name: TrackedEventName; properties: Record<string, string> }

// Runtime copy of the declared names, so a name read from the DOM is checked before it is sent.
const EVENT_NAMES = {
  "cta-projects": true,
  "cta-ecosystem": true,
  "ecosystem-card": true,
  "project-open": true,
  "language-switch": true,
  "social-click": true,
} satisfies Record<TrackedEventName, true>

const PROPERTY_PREFIX = "data-event-"

export function trackEvent<E extends TrackedEventName>(
  name: E,
  ...[properties]: OptionalProperties<E>
): TrackedEventAttributes {
  const attributes: TrackedEventAttributes = { "data-event": name }
  for (const [key, value] of Object.entries(properties ?? {})) {
    attributes[`${PROPERTY_PREFIX}${key}`] = String(value)
  }
  return attributes
}

// Finds the event declared on the clicked element or on its closest declaring ancestor.
export function readTrackedEvent(element: Element): TrackedEvent | null {
  const declaring = element.closest("[data-event]")
  if (declaring === null) return null

  const name = declaring.getAttribute("data-event")
  if (!isTrackedEventName(name)) return null

  const properties: Record<string, string> = {}
  for (const attribute of Array.from(declaring.attributes)) {
    if (attribute.name.startsWith(PROPERTY_PREFIX)) {
      properties[attribute.name.slice(PROPERTY_PREFIX.length)] = attribute.value
    }
  }
  return { name, properties }
}

function isTrackedEventName(name: string | null): name is TrackedEventName {
  return name !== null && Object.hasOwn(EVENT_NAMES, name)
}

// Events without properties take no second argument; events with properties require it.
type OptionalProperties<E extends TrackedEventName> =
  EventProperties[E] extends Record<string, never> ? [] : [EventProperties[E]]
