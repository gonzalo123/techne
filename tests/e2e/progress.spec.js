import { expect } from "@playwright/test";
import { test, replaceCode } from "./session.js";

test("draft and locale survive navigation and reload on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click("[data-lang=en]");
  await replaceCode(page, "print('draft 👋')");
  await page.click("#catalog");
  await page.locator("#choices button").nth(1).click();
  await expect(page.locator("h1")).toHaveText("Extensible discounts");
  await page.reload();
  await expect(page.locator("h1")).toHaveText("Extensible discounts");
  await page.click("#prev");
  await expect(page.locator(".cm-content")).toContainText("draft 👋");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  await page.click("#run");
  await expect(page.locator("#feedback")).toContainText("draft 👋");
});

test("changing a submission does not award stale results", async ({ page }) => {
  await page.click("#answer");
  const solution = await page.locator("#statement pre").textContent();
  await replaceCode(page, "import time\ntime.sleep(1)\n" + solution);
  await page.click("#run");
  await replaceCode(page, "# new draft");
  await expect(page.locator(".prompt")).toContainText("Has editado");
  await expect(page.locator("#score")).toHaveText(/^0\//);
});

test("workspace fits small phones, tablets and laptops", async ({ page }) => {
  for (const width of [320, 375, 430, 768, 861, 1024, 1280, 1536]) {
    await page.setViewportSize({ width, height: 800 });
    await page.click("[data-lang=en]");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    for (const locator of [".tabs", ".actions", "header", "footer"]) {
      expect(
        await page
          .locator(locator)
          .evaluate((el) => el.scrollWidth <= el.clientWidth),
        locator + " overflows at " + width,
      ).toBe(true);
    }
  }
});
