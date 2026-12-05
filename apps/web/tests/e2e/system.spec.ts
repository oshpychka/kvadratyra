import { expect, test } from "@playwright/test";

test.skip(
  ({ viewport }) => (viewport?.width ?? 0) < 768,
  "editing is desktop only",
);

test("reopens the editor without a network", async ({ page, context }) => {
  await page.goto("/editor");
  const heading = page.getByRole("heading", { name: "Моя квартира" });
  await expect(heading).toBeVisible({ timeout: 20_000 });
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    await new Promise((resolve) => setTimeout(resolve, 1500));
  });
  await context.setOffline(true);
  await page.reload();
  await expect(heading).toBeVisible({ timeout: 20_000 });
  await expect(
    page.getByRole("status", { name: /Немає інтернету/ }),
  ).toBeVisible();
});

test("explains that the browser has no 3d", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value(this: HTMLCanvasElement, type: string, options?: unknown) {
        if (type === "webgl2") return null;
        return Reflect.apply(original, this, [type, options]);
      },
    });
  });
  await page.goto("/editor");
  await expect(
    page.getByRole("heading", { name: "Браузер не показує 3D" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Firefox" })).toBeVisible();
});

test("exports the project to a file and opens it again", async ({ page }) => {
  await page.goto("/editor");
  await expect(page.getByRole("heading", { name: "Моя квартира" })).toBeVisible(
    { timeout: 20_000 },
  );
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Експорт проєкту" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("Моя квартира.kvadratura.json");
  const path = await file.path();
  await page.locator("input[type=file]").setInputFiles(path);
  await expect(page.getByText("Проєкт відкрито з файлу")).toBeVisible();
});

test("refuses a file that is not a project", async ({ page }) => {
  await page.goto("/editor");
  await expect(page.getByRole("heading", { name: "Моя квартира" })).toBeVisible(
    { timeout: 20_000 },
  );
  await page.locator("input[type=file]").setInputFiles({
    name: "notes.json",
    mimeType: "application/json",
    buffer: Buffer.from("not json"),
  });
  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "Це не файл проєкту Квадратури." }),
  ).toBeVisible();
});

test("offers the demo instead of the editor on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/editor");
  await page.getByRole("link", { name: "Подивитися демо-проєкт" }).click();
  await expect(page).toHaveURL(/\/demo$/);
});
