import { expect, test, type Page } from "@playwright/test";

const ceilingField = (page: Page) => page.getByLabel("Висота стелі");

const openEditor = async (page: Page) => {
  await page.goto("/editor");
  await expect(page.getByRole("heading", { name: "Моя квартира" })).toBeVisible(
    { timeout: 20_000 },
  );
};

const setCeiling = async (page: Page, value: string) => {
  await ceilingField(page).fill(value);
  await ceilingField(page).press("Enter");
};

test.skip(
  ({ viewport }) => (viewport?.width ?? 0) < 768,
  "editing is desktop only",
);

test("project survives a page reload", async ({ page }) => {
  await openEditor(page);
  await setCeiling(page, "300");
  await expect(page.getByTestId("save-indicator")).toHaveAttribute(
    "data-state",
    "saved",
    { timeout: 15_000 },
  );
  await page.reload();
  await expect(ceilingField(page)).toHaveValue("300", { timeout: 20_000 });
});

test("undo and redo restore the ceiling height", async ({ page }) => {
  await openEditor(page);
  const initial = await ceilingField(page).inputValue();
  await setCeiling(page, "250");
  await expect(ceilingField(page)).toHaveValue("250");
  await page.getByRole("button", { name: "Скасувати" }).click();
  await expect(ceilingField(page)).toHaveValue(initial);
  await page.keyboard.press("ControlOrMeta+Shift+z");
  await expect(ceilingField(page)).toHaveValue("250");
});

test("invalid height is explained and not applied", async ({ page }) => {
  await openEditor(page);
  await setCeiling(page, "20");
  await expect(page.getByText("Введіть число від 180 до 600")).toBeVisible();
  await expect(ceilingField(page)).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("button", { name: "Скасувати" })).toBeDisabled();
});

test("draws a wall with a typed length and edits it", async ({ page }) => {
  await openEditor(page);
  const plan = page.getByRole("application", { name: "План квартири" });
  const box = await plan.boundingBox();
  if (!box) throw new Error("Plan is not visible");
  const start = { x: box.x + 440, y: box.y + 380 };

  await page.keyboard.press("w");
  await page.mouse.move(start.x, start.y);
  await page.mouse.click(start.x, start.y);
  await page.mouse.move(start.x + 120, start.y + 3, { steps: 4 });
  await page.keyboard.type("200");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  await page.keyboard.press("v");

  const scale = await page.evaluate(() => {
    const text = document.querySelector("output")?.textContent ?? "100";
    return (Number.parseInt(text, 10) / 100) * 0.1;
  });
  await page.mouse.click(start.x + 1000 * scale, start.y);

  const length = page.getByLabel("Довжина");
  await expect(length).toHaveValue("200");
  await length.fill("180");
  await length.press("Enter");
  await expect(length).toHaveValue("180");
  await page.keyboard.press("ControlOrMeta+z");
  await expect(length).toHaveValue("200");
});
