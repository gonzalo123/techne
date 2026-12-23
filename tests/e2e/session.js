import { expect, test as base } from "@playwright/test";

export const test = base.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    // Exercise the local runtime fallback so CI can run without Internet.
    await page.route("https://cdn.jsdelivr.net/**", (route) => route.abort());
    await page.goto("./refactor.html");
    await expect(page.locator("#runtime")).toHaveClass("ready");
    await use(page);
    expect(errors).toEqual([]);
  },
});

export async function replaceCode(page, code) {
  const box = page.locator(".cm-content");
  await box.click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.insertText(code);
}
