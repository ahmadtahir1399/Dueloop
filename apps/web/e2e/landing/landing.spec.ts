// Landing page (2026-11-25): the live hero window, the feature scenes and the seven-steps tab list. Replaces the
// D15–D18 checks of the retired 3D story. Step timing: one step every 6.2 s (features/landing/steps.tsx STEP_MS).
import { expect, test, type Page } from "@playwright/test";

const tabs = (page: Page) => page.getByRole("tablist", { name: "Steps" }).getByRole("tab");

test("exactly one h1, the sign-up link, and no forms", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Get paid on time, without the awkward follow-ups.");
  await expect(page.getByRole("link", { name: "Create an account" }).first()).toHaveAttribute("href", "/sign-up");
  await expect(page.locator("form")).toHaveCount(0);
});

test.describe("seven steps", () => {
  test("seven tabs; the first is selected and its text is in the panel", async ({ page }) => {
    await page.goto("/");
    await expect(tabs(page)).toHaveCount(7);
    await expect(tabs(page).first()).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("tabpanel")).toContainText("Import");
  });

  test("advances on its own while on screen", async ({ page }) => {
    await page.goto("/");
    await page.locator("#how").scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0); // not hovering the section
    await expect(tabs(page).nth(1)).toHaveAttribute("aria-selected", "true", { timeout: 10_000 });
  });

  test("clicking and arrow keys choose a step; hovering holds it", async ({ page }) => {
    await page.goto("/");
    await tabs(page).nth(4).click();
    await expect(tabs(page).nth(4)).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("tabpanel")).toContainText("Respond");
    await page.keyboard.press("ArrowDown");
    await expect(tabs(page).nth(5)).toHaveAttribute("aria-selected", "true");
    await expect(tabs(page).nth(5)).toBeFocused();
    await page.waitForTimeout(7_500); // longer than one step, pointer still over the section
    await expect(tabs(page).nth(5)).toHaveAttribute("aria-selected", "true");
  });

  test("Pause steps stops the advance", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Pause steps" }).click();
    await page.mouse.move(0, 0);
    await page.waitForTimeout(7_500);
    await expect(tabs(page).first()).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("button", { name: "Play steps" })).toHaveAttribute("aria-pressed", "true");
  });

  test("reduced motion: nothing advances and there are no pause buttons", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.locator("#how").scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0);
    await page.waitForTimeout(7_500);
    await expect(tabs(page).first()).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("button", { name: /Pause/ })).toHaveCount(0);
  });
});

test("the hero demo can be paused", async ({ page }) => {
  await page.goto("/");
  const pause = page.getByRole("button", { name: "Pause demo" });
  await pause.click();
  await expect(page.getByRole("button", { name: "Play demo" })).toHaveAttribute("aria-pressed", "true");
});

test("390 px: no horizontal scroll", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
