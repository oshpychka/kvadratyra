import { expect, test } from "@playwright/test";

test("landing leads to the editor without sign up", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  const cta = page.getByRole("link", { name: "Створити свій інтер’єр" });
  await expect(cta).toBeInViewport();
  await cta.click();
  await expect(page).toHaveURL(/\/editor$/);
  await expect(page.getByRole("heading", { name: "Моя квартира" })).toBeVisible(
    { timeout: 20_000 },
  );
});

test("editor and dev pages stay out of search", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /editor");
  const designSystem = await request.get("/dev/design-system");
  expect(designSystem.status()).toBe(404);
});
