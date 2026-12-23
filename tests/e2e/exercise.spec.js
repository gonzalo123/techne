import { expect } from "@playwright/test";
import { test, replaceCode } from "./session.js";

test("starter, reference solution and saved progress across the catalog", async ({
  page,
}) => {
  const ids = (
    await (await page.request.get("./exercises/catalog.json")).json()
  ).exercises;
  for (const [index, id] of ids.entries()) {
    if (index) await page.click("#next");
    const entry = await (
      await page.request.get("./exercises/" + id + "/exercise.json")
    ).json();
    await expect(page.locator("h1")).toHaveText(entry.title.es);
    await page.click("#run");
    await expect(
      page.locator(".category").first().locator(".badge"),
    ).toHaveClass(entry.variants.starter.functional ? /passed/ : /failed/);
    await expect(
      page.locator(".category").last().locator(".badge"),
    ).toHaveClass(entry.variants.starter.design ? /passed/ : /failed/);
    await page.click("#answer");
    const code = await page.locator("#statement pre").textContent();
    await replaceCode(page, code);
    await page.keyboard.press("Control+Enter");
    await expect(page.locator(".badge.passed")).toHaveCount(2);
    await expect(page.locator("#score")).toHaveText(
      index + 1 + "/" + ids.length,
    );
  }
  await page.reload();
  await expect(page.locator("#score")).toHaveText(
    ids.length + "/" + ids.length,
  );
});

test("syntax error, jump to line and reset", async ({ page }) => {
  await replaceCode(page, "x = 0\nif True");
  await page.click("#run");
  await expect(page.locator(".alert")).toContainText("Error de sintaxis");
  await page.click(".line-link");
  await expect(page.locator("#cursor")).toContainText("2,");
  await page.click("#reset");
  await page.click("dialog .primary");
  await expect(page.locator(".cm-content")).toContainText("class Invoice");
  await expect(page.locator(".pending")).toHaveCount(2);
});
