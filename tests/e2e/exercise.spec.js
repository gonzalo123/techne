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

test("Katayuno exposes the functional tests while reserving the unknown observer", async ({
  page,
}) => {
  await page.goto("./refactor.html?exercise=ocp-katayuno");
  await expect(page.locator("h1")).toHaveText("Avisos del Katayuno", {
    timeout: 3000,
  });
  await page.click("#statement summary");
  await expect(page.locator("#statement pre")).toContainText(
    "test_subscribers",
  );
  await expect(page.locator("#statement pre")).not.toContainText(
    "design_new_observer",
  );
  await page.click("#run");
  await expect(page.locator(".category").last()).toContainText(
    "observador nuevo",
  );
  await page.click("[data-lang=en]");
  await expect(page.locator("#statement summary")).toContainText(
    "functional tests",
  );
});

test("focused exercises explain a single design failure in both languages", async ({
  page,
}) => {
  for (const [id, label, es, en] of [
    ["cqs-inbox", "CQS", "Consultar dos veces", "Previewing twice"],
    ["lsp-prices", "LSP", "Un código desconocido", "An unknown code"],
    ["isp-devices", "ISP", "Solo imprimir", "Printing alone"],
  ]) {
    await page.goto("./refactor.html?exercise=" + id);
    await expect(page.locator(".meta .tag")).toHaveText(label);
    await page.click("[data-lang=es]");
    await page.click("#statement summary");
    await expect(page.locator("#statement pre")).toContainText("def test_");
    await expect(page.locator("#statement pre")).not.toContainText(
      "def design_",
    );
    await page.click("#run");
    const design = page.locator(".category").last();
    await expect(design.locator(".problem")).toContainText([es]);
    await expect(design).not.toContainText("Se cumplen las reglas");
    await page.click("[data-lang=en]");
    await expect(design.locator(".problem")).toContainText([en]);
    await expect(page.locator("#statement")).toContainText("Try it");
  }
});
