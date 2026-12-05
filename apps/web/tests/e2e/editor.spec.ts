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

test("places a wardrobe and sets its distance to the wall", async ({
  page,
}) => {
  await openEditor(page);
  const plan = page.getByRole("application", { name: "План квартири" });
  const box = await plan.boundingBox();
  if (!box) throw new Error("Plan is not visible");

  await page.keyboard.press("c");
  await page.getByRole("button", { name: /^Шафа/ }).first().click();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.getByRole("heading", { name: "Шафа" })).toBeVisible();

  const gaps = page.getByRole("button", { name: "Змінити відстань до стіни" });
  const typed = gaps.filter({ hasText: /^100$/ });
  await expect(typed).toHaveCount(0);
  await gaps.first().click();
  const input = page.getByLabel("Відстань до стіни, см");
  await input.fill("100");
  await input.press("Enter");
  await expect(typed).toHaveCount(1);

  await page.keyboard.press("ControlOrMeta+z");
  await expect(typed).toHaveCount(0);

  const bar = page.getByRole("toolbar", { name: "Дії з предметом" });
  await bar.getByRole("button", { name: "Дублювати" }).click();
  await expect(page.getByRole("heading", { name: "Шафа" })).toBeVisible();
  await bar.getByRole("button", { name: "Видалити" }).click();
  await expect(bar).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Шафа" })).toHaveCount(0);
});

const placeWardrobe = async (page: Page) => {
  const plan = page.getByRole("application", { name: "План квартири" });
  const box = await plan.boundingBox();
  if (!box) throw new Error("Plan is not visible");
  const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.keyboard.press("c");
  await page.getByRole("button", { name: /^Шафа/ }).first().click();
  await page.mouse.move(center.x, center.y);
  await page.mouse.click(center.x, center.y);
  await expect(page.getByRole("heading", { name: "Шафа" })).toBeVisible();
  await page.keyboard.press("c");
  await page.keyboard.press("Escape");
  return center;
};

test("selects furniture with a box on the plan", async ({ page }) => {
  await openEditor(page);
  const center = await placeWardrobe(page);
  await expect(page.getByRole("heading", { name: "Шафа" })).toHaveCount(0);

  const scale = await page.evaluate(() => {
    const text = document.querySelector("output")?.textContent ?? "100";
    return (Number.parseInt(text, 10) / 100) * 0.1;
  });
  const reach = 900 * scale;
  await page.mouse.move(center.x - reach, center.y - reach);
  await page.mouse.down();
  await page.mouse.move(center.x + reach, center.y + reach, { steps: 6 });
  await page.mouse.up();
  await expect(page.getByRole("heading", { name: "Шафа" })).toBeVisible();
});

test("selects everything and removes it in one step", async ({ page }) => {
  await openEditor(page);
  await placeWardrobe(page);
  await page.keyboard.press("ControlOrMeta+a");
  const panel = page.getByRole("complementary", { name: "Властивості" });
  await expect(panel.getByText("4 стіни, 2 прорізи, 1 предмет")).toBeVisible();

  await page.keyboard.press("Delete");
  const dialog = page.getByRole("dialog", {
    name: "Видалити разом з несучою стіною?",
  });
  await dialog.getByRole("button", { name: "Видалити" }).click();
  await expect(panel.getByText("4 стіни, 2 прорізи, 1 предмет")).toHaveCount(0);
  await page.keyboard.press("ControlOrMeta+a");
  await expect(panel.getByText(/стіни|предмет/)).toHaveCount(0);

  await page.keyboard.press("ControlOrMeta+z");
  await page.keyboard.press("ControlOrMeta+a");
  await expect(panel.getByText("4 стіни, 2 прорізи, 1 предмет")).toBeVisible();
});

test("enters the walk and leaves it with Escape", async ({ page }) => {
  await openEditor(page);
  await page.keyboard.press("4");
  const pause = page.getByRole("heading", { name: "Прогулянка" });
  await expect(pause).toBeVisible();
  await expect(page.getByRole("button", { name: "Почати Tab" })).toBeVisible();
  await expect(page.getByText("Звільнити або повернути мишку")).toBeVisible();
  await expect(page.getByRole("navigation")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(pause).toHaveCount(0);
  await expect(
    page.getByRole("radio", { name: "3D", checked: true }),
  ).toBeVisible();
});

test("saves a snapshot of the 3d view as png", async ({ page }) => {
  await openEditor(page);
  await page.keyboard.press("2");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: /Зберегти знімок/ }).click();
  expect((await download).suggestedFilename()).toMatch(/\.png$/);
  await expect(
    page.getByRole("status").filter({ hasText: "Знімок збережено" }),
  ).toBeVisible();
});

test("opens the checks panel with the disclaimer", async ({ page }) => {
  await openEditor(page);
  const toggle = page.getByRole("button", { name: /Перевірки/ });
  await toggle.click();
  const panel = page.getByRole("region", { name: "Усі перевірки проєкту" });
  await expect(panel).toBeVisible();
  await expect(panel).toContainText("не замінюють проєкт від інженера");
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

test("hands the project over between two tabs", async ({ page, context }) => {
  await openEditor(page);
  await setCeiling(page, "260");
  await expect(page.getByTestId("save-indicator")).toHaveAttribute(
    "data-state",
    "saved",
    { timeout: 15_000 },
  );

  const second = await context.newPage();
  await openEditor(second);
  const notice = second.getByRole("dialog", {
    name: "Проєкт відкрито в іншій вкладці",
  });
  await expect(notice).toBeVisible();
  await notice.getByRole("button", { name: "Працювати тут" }).click();
  await expect(notice).toHaveCount(0);
  await expect(ceilingField(second)).toHaveValue("260");

  await expect(
    page.getByRole("dialog", { name: "Проєкт відкрито в іншій вкладці" }),
  ).toBeVisible();
  await setCeiling(second, "255");
  await expect(ceilingField(second)).toHaveValue("255");
});
