import { readTrackedEvent, trackEvent } from "./analytics"

describe("trackEvent", () => {
  it("names the event", () => {
    expect(trackEvent("cta-projects")).toEqual({ "data-event": "cta-projects" })
  })

  it("turns each property into its own data attribute", () => {
    expect(trackEvent("project-open", { project: "atlas", placement: "featured" })).toEqual({
      "data-event": "project-open",
      "data-event-project": "atlas",
      "data-event-placement": "featured",
    })
  })
})

describe("readTrackedEvent", () => {
  function render(html: string): Element {
    document.body.innerHTML = html
    const target = document.querySelector("[data-testid=target]")
    if (target === null) throw new Error("the fixture has no target")
    return target
  }

  it("reads the event declared on the clicked element", () => {
    const target = render(`<a data-testid="target" data-event="cta-ecosystem">Écosystème</a>`)
    expect(readTrackedEvent(target)).toEqual({ name: "cta-ecosystem", properties: {} })
  })

  it("reads the event of the closest declaring ancestor, with its properties", () => {
    const target = render(
      `<a data-event="ecosystem-card" data-event-target="voidedge"><span data-testid="target">VoidEdge</span></a>`
    )
    expect(readTrackedEvent(target)).toEqual({ name: "ecosystem-card", properties: { target: "voidedge" } })
  })

  it("ignores a click outside any declared event", () => {
    expect(readTrackedEvent(render(`<p data-testid="target">Texte</p>`))).toBeNull()
  })

  it("ignores an event name the site does not declare", () => {
    expect(readTrackedEvent(render(`<a data-testid="target" data-event="unknown">Lien</a>`))).toBeNull()
  })
})
