import { expect, test } from "@playwright/test";

test.skip(
  ({ viewport }) => (viewport?.width ?? 0) < 768,
  "editing is desktop only",
);

test("builds a camera route and previews it", async ({ page }) => {
  await page.goto("/editor");
  await expect(page.getByRole("heading", { name: "Моя квартира" })).toBeVisible(
    { timeout: 20_000 },
  );
  await page.keyboard.press("2");
  await page.getByRole("button", { name: "Відеопроліт" }).click();
  const panel = page.getByRole("dialog", { name: "Відеопроліт" });
  await expect(panel).toBeVisible();

  await panel.getByText("Свої точки").click();
  const add = panel.getByRole("button", { name: "Додати точку" });
  await add.click();
  await add.click();
  await expect(panel.getByText("Точка 2")).toBeVisible();

  await panel.getByRole("button", { name: "Переглянути" }).click();
  await expect(page.getByText("Перегляд маршруту")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel).toBeVisible();

  await panel.getByRole("button", { name: "Очистити" }).click();
  await expect(panel.getByText("Точка 1")).toHaveCount(0);
});
