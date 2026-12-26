import { expect, test } from "@playwright/test";
import { APP_NAME } from "../src/components/brand";
import { t } from "../src/kit/i18n";
import { actAs, go, setOnline, shot, slowServer } from "./helpers";

/** The product's paths, step by step as a person walks them; each state is reached by acting, never by switching. */

test("a stranger signs in from the home page and signs out", async ({
  page,
}) => {
  await go(page, "/");
  await expect(page.getByRole("heading", { name: APP_NAME })).toBeVisible();
  await shot(page, "01-home-stranger");
  await page.getByRole("link", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/#\/sign-in$/);
  await shot(page, "02-sign-in");
  await page.getByLabel("Email").fill("ada@example.com");
  await page.getByLabel("Password").fill("difference-engine");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Wrong email or password.")).toBeVisible();
  // The email stays; only the password is asked again.
  await expect(page.getByLabel("Email")).toHaveValue("ada@example.com");
  await shot(page, "02b-wrong-password");
  await page.getByLabel("Password").fill("analytical-engine");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("link", { name: "Ada Lovelace" })).toBeVisible();
  await expect(page.getByTestId("proto-panel-open")).toContainText(
    "Ada Lovelace",
  );
  await shot(page, "03-home-signed-in");
  // While the account loads, the header offers nothing — never a stranger's "Sign in".
  await slowServer(page, 3000);
  await page.reload();
  await expect(page.getByRole("heading", { name: APP_NAME })).toBeVisible();
  await expect(page.getByRole("link", { name: "Sign in" })).toHaveCount(0);
  await shot(page, "03b-home-loading");
  await slowServer(page, null);
  await page.reload();
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
});

test("an account that cannot load says so and offers a retry, not the stranger's Sign in", async ({
  page,
}) => {
  await go(page, "/");
  await actAs(page, "Ada Lovelace");
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
  await setOnline(page, false);
  await page.reload();
  await expect(page.getByRole("alert")).toContainText(t.noNetwork);
  await expect(page.getByRole("link", { name: "Sign in" })).toHaveCount(0);
  await shot(page, "03c-home-offline");
  await setOnline(page, true);
  // Back online the page may have asked again by itself; the button is the sure way.
  const retry = page.getByRole("button", { name: t.retry });
  if (await retry.isVisible()) await retry.click();
  await expect(page.getByRole("link", { name: "Ada Lovelace" })).toBeVisible();
});

test("the header of a signed-in person fits 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await go(page, "/");
  await actAs(page, "Ada Lovelace");
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});

test("a wrong address shows the page for it, with a way home", async ({
  page,
}) => {
  await go(page, "/no-such-page");
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();
  await expect(page).toHaveTitle(/^Page not found/);
  await shot(page, "04-not-found");
  await page.getByRole("link", { name: "Back to home" }).click();
  await expect(page.getByRole("heading", { name: APP_NAME })).toBeVisible();
});

/** A tiny picture, the file a person picks. */
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEUlEQVR4nGPQqk/CihiGlgQAB05CwSa3UrMAAAAASUVORK5CYII=",
  "base64",
);

for (const [name, fallback] of [
  ["Ada Lovelace", "picture"],
  ["Grace Hopper", "initials"],
] as const) {
  test(`${name} uploads a photo, removes it and sees the ${fallback}`, async ({
    page,
  }) => {
    await go(page, "/");
    await actAs(page, name);
    await page.getByRole("link", { name: "Open your profile" }).click();
    await expect(
      page.getByRole("button", { name: "Upload photo" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Remove photo" }),
    ).toHaveCount(0);
    const header = page.getByRole("link", { name });
    const shown = async () => {
      if (fallback === "initials") await expect(header).toContainText("GH");
      else
        await expect(header.locator("img")).toHaveAttribute("src", /svg\+xml/);
    };
    await shown();
    await shot(page, `05-profile-${fallback}`);
    await page
      .getByLabel("Photo file")
      .setInputFiles({ name: "me.png", mimeType: "image/png", buffer: PNG });
    await expect(header.locator("img")).toHaveAttribute(
      "src",
      /^data:image\/w/,
    );
    await expect(page.getByText("Photo saved.")).toBeVisible();
    await shot(page, `06-profile-photo-${fallback}`);
    await page.getByRole("button", { name: "Remove photo" }).click();
    await expect(
      page.getByRole("dialog", { name: "Remove photo?" }),
    ).toBeVisible();
    await shot(page, `07-remove-photo-${fallback}`);
    await page.getByRole("button", { name: "Remove", exact: true }).click();
    await expect(page.getByText("Photo removed.")).toBeVisible();
    await shown();
  });
}

test("the profile refuses a stranger and a broken file, and waits for the network", async ({
  page,
}) => {
  await go(page, "/");
  await page.getByRole("link", { name: "Open your profile" }).click();
  await expect(page).toHaveURL(/#\/sign-in$/);
  await go(page, "/");
  await actAs(page, "Ada Lovelace");
  await slowServer(page, 3000);
  await go(page, "/account");
  await page.reload();
  await expect(page.getByRole("status")).toHaveText(t.loading);
  await shot(page, "08-profile-loading");
  await slowServer(page, null);
  await page.reload();
  await page.getByLabel("Photo file").setInputFiles({
    name: "me.png",
    mimeType: "image/png",
    buffer: Buffer.from("not a picture"),
  });
  await expect(page.getByText("Couldn't read that file.")).toBeVisible();
  await shot(page, "08b-profile-bad-file");
  await setOnline(page, false);
  await expect(
    page.getByRole("button", { name: "Upload photo" }),
  ).toBeDisabled();
  await shot(page, "08c-profile-offline");
});
