import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("https://cdn.jsdelivr.net/**", (route) => route.abort());
  await page.goto("./kata.html?kata=string-calculator");
  await expect(page.locator("#run")).toBeEnabled();
});

test("double click visibly selects the whole Python identifier and typing replaces it", async ({
  page,
}) => {
  const tests = page.locator("#tests");
  await tests.getByText("test_empty_string", { exact: true }).dblclick();
  expect(await page.evaluate(() => getSelection().toString())).toBe(
    "test_empty_string",
  );
  await expect(tests.locator(".cm-selectionBackground")).toBeVisible();
  // CodeMirror draws the selection behind the line. An opaque line hides it.
  expect(
    await tests.locator(".cm-activeLine").evaluate((line) => {
      const canvas = document.createElement("canvas").getContext("2d");
      canvas.fillStyle = getComputedStyle(line).backgroundColor;
      canvas.fillRect(0, 0, 1, 1);
      return canvas.getImageData(0, 0, 1, 1).data[3];
    }),
  ).toBeLessThan(80);
  await page.keyboard.insertText("test_empty");
  await expect(tests).toContainText("def test_empty():");
  await page.keyboard.press("ControlOrMeta+z");
  await expect(tests).toContainText("test_empty_string");
});

test("the run shortcut leaves both documents untouched", async ({ page }) => {
  const source = page.locator("#source .cm-content");
  await source.click();
  const before = await page.locator(".cm-content").allInnerTexts();
  await page.keyboard.press("ControlOrMeta+Enter");
  await expect(page.locator("#feedback")).toContainText("sin protección");
  expect(await page.locator(".cm-content").allInnerTexts()).toEqual(before);
});

test("find and replace works on the active file only in both languages", async ({
  page,
}) => {
  const tests = page.locator("#tests");
  await tests.getByText("test_empty_string", { exact: true }).dblclick();
  await page.keyboard.press("ControlOrMeta+f");
  await expect(tests.getByPlaceholder("Buscar")).toHaveValue(
    "test_empty_string",
    { timeout: 2000 },
  );
  await tests.getByPlaceholder("Reemplazar").fill("test_zero");
  await tests.locator("button[name=replaceAll]").click();
  await expect(tests.locator(".cm-content")).toContainText("test_zero");
  await page.keyboard.press("Escape");
  await page.click("[data-lang=en]");
  await page.click("#sourceFile .find-code");
  await expect(page.locator("#source").getByPlaceholder("Find")).toBeVisible();
  await expect(page.locator("#source .cm-content")).toContainText(
    "def add(numbers)",
  );
});

test("multiple selections, paired brackets, indentation and Python completion", async ({
  page,
}) => {
  const source = page.locator("#source .cm-content");
  await source.click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.insertText("def add(numbers):\n    return numbers");
  await page.keyboard.press("ControlOrMeta+d");
  await page.keyboard.press("ControlOrMeta+d");
  await page.keyboard.insertText("values");
  await expect(source).toContainText("def add(values):    return values");
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.insertText("def total");
  await page.keyboard.type("(");
  await expect(source).toContainText("total()");
  await page.keyboard.type("):");
  await page.keyboard.press("Enter");
  await page.keyboard.type("retu");
  await page.keyboard.press("Control+Space");
  await expect(page.locator(".cm-tooltip-autocomplete")).toContainText(
    "return",
  );
  await page.keyboard.press("Tab");
  await expect(source.locator(".cm-line").last()).toHaveText(/^    return/);
});

test("syntax error is marked in the relevant file until the next edit", async ({
  page,
}) => {
  const tests = page.locator("#tests .cm-content");
  await tests.click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.insertText("def test_broken(");
  await page.click("#run");
  await expect(page.locator("#feedback")).toContainText("SyntaxError");
  await expect(tests.locator(".cm-lintRange-error")).toBeVisible({
    timeout: 2000,
  });
  await expect(page.locator("#source .cm-lintRange-error")).toHaveCount(0);
  await tests.click();
  await page.keyboard.insertText("x");
  await expect(tests.locator(".cm-lintRange-error")).toHaveCount(0);
});

test("folding code in one file does not collapse the other editor", async ({
  page,
}) => {
  await page
    .locator("#tests")
    .getByTitle("Plegar línea", { exact: true })
    .click();
  await expect(page.locator("#tests .cm-foldPlaceholder")).toBeVisible();
  await expect(page.locator("#source .cm-content")).toContainText("pass");
  await page.click("#tests .cm-foldPlaceholder");
  await page.click("#testsFile .zoom");
  await expect(page.locator("#sourceFile")).toBeHidden();
  await page.click("#testsFile .zoom");
  await expect(page.locator("#sourceFile")).toBeVisible();
});

test("refactoring uses the same visible selection and search tools", async ({
  page,
}) => {
  await page.goto("./refactor.html");
  await page
    .locator("#editor")
    .getByText("Invoice", { exact: true })
    .first()
    .dblclick();
  expect(await page.evaluate(() => getSelection().toString())).toBe("Invoice");
  await page.click(".find-code");
  await expect(page.getByPlaceholder("Buscar")).toHaveValue("Invoice");
});
