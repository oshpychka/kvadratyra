import { expect, test } from "@playwright/test";

test("landing leads to the editor without sign up", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  const cta = page
    .getByRole("link", { name: "Створити свій інтер’єр" })
    .first();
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

test("shows the demo apartment from the landing", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Подивитися демо" }).click();
  await expect(page).toHaveURL(/\/demo$/);
  await expect(
    page.getByRole("img", { name: "3D-модель демо-квартири" }),
  ).toBeVisible({ timeout: 20_000 });
  await page.getByRole("radio", { name: "Зверху" }).check({ force: true });
  await expect(page.getByRole("radio", { name: "Зверху" })).toBeChecked();
});

test("links the legal pages from the footer", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Ліцензії" }).click();
  await expect(page.getByRole("heading", { name: "Ліцензії" })).toBeVisible();
  await expect(page.getByText("Onest", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Політика конфіденційності" }).click();
  await expect(
    page.getByRole("heading", { name: "Політика конфіденційності" }),
  ).toBeVisible();
});

test("lists only public pages in the sitemap", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/privacy</loc>");
  expect(sitemap).not.toContain("/editor");
  expect(sitemap).not.toContain("/demo");
});

test("assembles the apartment on the first screen of a wide screen", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "the phone keeps the picture");
  await page.goto("/");
  const caption = page.locator("[aria-live=polite]");
  await expect(caption).toContainText("1/6", { timeout: 20_000 });
  await page.getByRole("button", { name: "Зупинити анімацію" }).click();
  await expect(
    page.getByRole("button", { name: "Продовжити анімацію" }),
  ).toBeVisible();
});

test("keeps the still picture when motion is reduced", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(
    page.getByRole("img", { name: /^Двокімнатна квартира в 3D/ }),
  ).toBeVisible();
  await page.waitForTimeout(1500);
  await expect(page.locator("canvas")).toHaveCount(0);
});
