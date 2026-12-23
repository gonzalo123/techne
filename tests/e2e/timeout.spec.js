import { expect } from "@playwright/test";
import { test, replaceCode } from "./session.js";

test("infinite loop leaves UI interactive and next run works", async ({
  page,
}) => {
  await replaceCode(page, "while True:\n    pass");
  await page.click("#run");
  await expect(page.locator("#runtime")).toHaveClass("running");
  await page.click("[data-lang=en]", { timeout: 2000 });
  await expect(page.locator("#runtime")).toHaveText("Running…", {
    timeout: 2000,
  });
  await expect(page.locator(".alert")).toContainText(
    "Time limit exceeded (5 s)",
  );
  await expect(page.locator("#runtime")).toHaveClass("ready");
  await page.click("#reset");
  await page.click("dialog .primary");
  await page.click("#run");
  await expect(page.locator(".category").first().locator(".badge")).toHaveText(
    "Passed",
  );
});
