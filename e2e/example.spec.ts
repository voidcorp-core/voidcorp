import { expect, test } from "@playwright/test"

test("home leads to the projects page", async ({ page }) => {
  await page.goto("./")

  await expect(page).toHaveTitle(/Void Corp/)
  await page.getByRole("link", { name: /Voir les projets/ }).click()
  await expect(page).toHaveURL(/\/projets$/)
  for (const name of ["Atlas", "Solaar", "Rekalibr", "Projet confidentiel", "Nexus", "Root", "NebulaBox"]) {
    await expect(page.getByRole("heading", { name, exact: true })).toBeVisible()
  }
})

test("the ecosystem leads to VoidEdge, not Volpio", async ({ page }) => {
  await page.goto("./")

  const card = page.getByRole("link", { name: /VoidEdge/ })
  await expect(card).toHaveAttribute("href", "https://voidedge.fr")
  await expect(card).toHaveAttribute("data-event-target", "voidedge")
  await expect(page.getByText("Volpio")).toHaveCount(0)
})

test("Rekalibr is listed as in build, without a link", async ({ page }) => {
  await page.goto("./projets")

  const row = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: "Rekalibr", exact: true }) })
  await expect(row.getByText("En construction", { exact: true })).toBeVisible()
  await expect(row.getByRole("link")).toHaveCount(0)
  await expect(page.locator('a[href*="rekalibr"]')).toHaveCount(0)
})

test("the projects page has a localized English address", async ({ page }) => {
  await page.goto("./en/projects")

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("What we build.")
  await expect(page.getByText("Under consideration", { exact: true })).toBeVisible()
})
