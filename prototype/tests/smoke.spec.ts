import { expect, test } from "@playwright/test";
import { t } from "../src/kit/i18n";
import { DB_VERSION } from "../src/spec/model";
import { people, seed } from "../src/spec/world";
import { actAs, go, panel, panelDialog } from "./helpers";

/**
 * The checks every prototype passes, whatever the product: a stranger gets a screen, each
 * seeded person gets theirs (a product without sign-in lists nobody, and the panel has no
 * «People»), the skip button, the panel works — theme, dragging — and a world saved by an
 * older `Db` gives way to a fresh one. The product's own journeys live in journeys.spec.ts.
 */

test("a stranger opens the prototype", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await go(page, "/");
  await expect(page.getByTestId("proto-panel-open")).toContainText(t.stranger);
  await expect(page.locator("main, form, h1").first()).toBeVisible();
  if (people(seed()).length === 0) {
    await panel(page, "world");
    await expect(
      panelDialog(page).getByRole("button", { name: t.tabs.people }),
    ).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test("the skip button moves focus to the content and keeps the address", async ({
  page,
}) => {
  await go(page, "/");
  await expect(page.locator("main").first()).toBeVisible();
  const skip = page.getByRole("button", { name: t.skipToContent });
  // A frame of the product's own without the kit's skip button: nothing to check.
  test.skip((await skip.count()) === 0, "the frame has no skip button");
  const url = page.url();
  await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  // WCAG 2.2 AA, target size: at least 24 px.
  const box = await skip.boundingBox();
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(24);
  expect(box?.width ?? 0).toBeGreaterThanOrEqual(24);
  await page.keyboard.press("Enter");
  await expect(page.locator("#content")).toBeFocused();
  expect(page.url()).toBe(url);
});

for (const person of people(seed())) {
  test(`${person.name} signs in from the panel`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await go(page, "/");
    await actAs(page, person.name);
    await expect(page.getByTestId("proto-panel-open")).toContainText(
      person.name,
    );
    await go(page, "/");
    await expect(page.locator("main").first()).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test("the theme is chosen in the panel", async ({ page }) => {
  await go(page, "/");
  await panel(page, "world");
  await panelDialog(page).getByRole("button", { name: t.themes.dark }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await panelDialog(page).getByRole("button", { name: t.themes.light }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("the panel and its tab are dragged out of the way and stay there", async ({
  page,
}) => {
  await go(page, "/");
  const tab = page.getByTestId("proto-panel-open");
  const drag = async (
    from: { x: number; y: number },
    to: { x: number; y: number },
  ) => {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 5 });
    await page.mouse.up();
  };
  const view = page.viewportSize() ?? { width: 1280, height: 800 };
  const at = await tab.boundingBox();
  if (!at) throw new Error("no panel tab");
  // Dropped past the middle, the tab sticks to the right edge; a drag does not open the panel.
  await drag(
    { x: at.x + at.width / 2, y: at.y + at.height / 2 },
    { x: view.width - 100, y: 120 },
  );
  await expect(panelDialog(page)).toBeHidden();
  const right = await tab.boundingBox();
  expect(Math.round((right?.x ?? 0) + (right?.width ?? 0))).toBe(view.width);
  expect(right?.y ?? 999).toBeLessThan(200);
  // A plain press still opens it; the panel is dragged by its header.
  await tab.click();
  const header = panelDialog(page).locator("header");
  const h = await header.boundingBox();
  if (!h) throw new Error("no panel header");
  await drag({ x: h.x + 40, y: h.y + h.height / 2 }, { x: 400, y: 60 });
  const moved = await panelDialog(page).boundingBox();
  expect(Math.round(moved?.y ?? 0)).toBeLessThan(80);
  // A reload keeps both places.
  await page.reload();
  await expect(tab).toBeVisible();
  const kept = await tab.boundingBox();
  expect(Math.round((kept?.x ?? 0) + (kept?.width ?? 0))).toBe(view.width);
  await tab.click();
  expect(
    Math.round((await panelDialog(page).boundingBox())?.y ?? 0),
  ).toBeLessThan(80);
});

test("the panel is worked from the keyboard", async ({ page }) => {
  await go(page, "/");
  const tab = page.getByTestId("proto-panel-open");
  await tab.focus();
  // Arrows do what dragging does: the other edge, another height.
  const before = await tab.boundingBox();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowUp");
  const after = await tab.boundingBox();
  const view = page.viewportSize() ?? { width: 1280, height: 800 };
  expect(Math.round((after?.x ?? 0) + (after?.width ?? 0))).toBe(view.width);
  expect(after?.y ?? 999).toBeLessThan(before?.y ?? 0);
  // The focus goes into the opened panel, and Escape brings it back to the tab.
  await page.keyboard.press("Enter");
  await expect(panelDialog(page)).toBeFocused();
  const y = (await panelDialog(page).boundingBox())?.y ?? 0;
  await page.keyboard.press("ArrowUp");
  expect((await panelDialog(page).boundingBox())?.y ?? 0).toBeLessThan(y);
  await page.keyboard.press("Escape");
  await expect(tab).toBeFocused();
  // The reset's question keeps it too, on the harmless answer.
  await panel(page, "world");
  await page.getByRole("button", { name: t.resetWorld }).press("Enter");
  await expect(page.getByRole("button", { name: t.cancel })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: t.resetWorld })).toBeFocused();
});

test("a world saved by an older shape of Db is replaced by a fresh one", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await go(page, "/");
  // What an older prototype left in the browser: another version, a db without today's fields.
  await page.evaluate((version) => {
    localStorage.setItem(
      "proto-world",
      JSON.stringify({ version, state: { db: {}, online: true, inbox: [] } }),
    );
  }, DB_VERSION - 1);
  await page.reload();
  await expect(page.locator("main, form, h1").first()).toBeVisible();
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("proto-world") ?? "{}"),
  );
  expect(saved.version).toBe(DB_VERSION);
  expect(Object.keys(saved.state.db)).toEqual(Object.keys(seed()));
  expect(errors).toEqual([]);
});
