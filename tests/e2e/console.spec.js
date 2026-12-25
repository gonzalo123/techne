import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("https://cdn.jsdelivr.net/**", (route) => route.abort());
});

async function open(page, path = "./kata.html?kata=string-calculator") {
  await page.goto(path);
  await expect(page.locator("#run")).toBeEnabled();
  await page.click("#replTab", { timeout: 3000 });
  await expect(page.locator("#replInput .cm-content")).toBeFocused();
}
async function submit(page, text, key = "Enter") {
  await page.locator("#replInput .cm-content").focus();
  await page.keyboard.insertText(text);
  await page.keyboard.press(key);
}

test("console persists across tests but cannot change the learner files or results", async ({
  page,
}) => {
  await open(page);
  const output = page.locator("#replLog");
  await submit(page, "n = 6\nn * 7");
  await expect(output).toContainText("42");
  await page.keyboard.press("ArrowUp");
  await expect(page.locator("#replInput")).toContainText("n * 7");
  await page.keyboard.press("ArrowDown");
  await submit(page, "n + 1", "ControlOrMeta+Enter");
  await expect(output.locator(".repl-output").last()).toHaveText("7");
  await expect(page.locator("#achievements")).toContainText("0/5");
  await expect(page.locator("#resultsTab")).toHaveAttribute(
    "aria-selected",
    "false",
  );
  await page.click("#run");
  await expect(page.locator("#feedback")).toBeVisible();
  await expect(page.locator("#feedback")).toContainText("sin protección");
  await page.click("#replTab");
  await page.click("#replClear");
  await expect(output).not.toContainText("42");
  await submit(page, "n * 10");
  await expect(output).toContainText("60");
  await expect(page.locator("#source")).toContainText("pass");
  await page.click("#replReset");
  await submit(page, "n");
  await expect(output).toContainText("NameError");
});

test("incomplete input, loading a copy, errors and language switching", async ({
  page,
}) => {
  await open(page);
  const log = page.locator("#replLog");
  await submit(page, "def double(x):");
  await expect(page.locator("#replInput .cm-line")).toHaveCount(2);
  await submit(page, "return x * 2");
  await expect(page.locator("#replInput .cm-content")).toHaveText("");
  await submit(page, "double(9)");
  await expect(log).toContainText("18");
  await submit(page, "add('')");
  await expect(log).toContainText("NameError");
  await page.click("#source .cm-content");
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.insertText("def add(s): return len(s)");
  await page.click("#replLoad");
  await expect(log).toContainText("calculator.py");
  await submit(page, 'add("hello")');
  await expect(log.locator(".repl-output").last()).toHaveText("5");
  await page.click("#source .cm-content");
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.insertText("def add(s): return len(s) + 1");
  await expect(page.locator("#replLoad")).toContainText("Actualizar copia", {
    timeout: 1500,
  });
  await submit(page, 'add("hello")');
  await expect(log.locator(".repl-output")).toHaveCount(3);
  await expect(log.locator(".repl-output").last()).toHaveText("5");
  await page.click("#replLoad");
  await expect(page.locator("#replLoad")).toContainText("Cargar código");
  await submit(page, 'add("hello")');
  await expect(log.locator(".repl-output").last()).toHaveText("6");
  await page.click("[data-lang=en]");
  await expect(page.locator("#replTab")).toContainText("Python console");
  await expect(log).toContainText("18");
  await page.click("#resultsTab");
  await expect(page.locator("#feedback")).toBeVisible();
});

test("refactoring files load in their own session and changing exercise clears the console", async ({
  page,
}) => {
  await open(page, "./refactor.html?exercise=srp-invoice");
  await page.click("#replLoad");
  await expect(page.locator("#replLog")).toContainText("invoice.py");
  await submit(page, "Invoice([10, 5]).total()");
  await expect(page.locator("#replLog")).toContainText("18.15");
  await page.click("#next");
  await expect(page.locator("h1")).toContainText("Descuentos");
  await page.click("#replTab");
  await submit(page, "Invoice");
  await expect(page.locator("#replLog")).toContainText("NameError");
  await expect(page.locator("#replLog")).not.toContainText("18.15");
});

test("a hung console can be interrupted, times out and recovers without blocking the page", async ({
  page,
}) => {
  await open(page);
  await submit(page, "while True: pass");
  await expect(page.locator("#replStop")).toBeVisible();
  await page.click("#replStop");
  await submit(page, "while True: pass");
  await page.click("#resultsTab", { timeout: 2000 });
  await expect(page.locator("#feedback")).toBeVisible();
  await page.click("#replTab");
  await expect(page.locator("#replLog")).toContainText("Tiempo agotado");
  await submit(page, "2**8");
  await expect(page.locator("#replLog")).toContainText("256");
});

test("keyboard and narrow touch screens can use both panels", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await open(page);
  await page.click("[data-lang=en]");
  const bar = page.locator("#console .results");
  expect(await bar.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await page.locator("#replTab").focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("#resultsTab")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#replTab")).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.type("x = 21");
  await page.keyboard.press("Shift+Enter");
  await page.keyboard.type("x * 2");
  await page.click("#replSend");
  await expect(page.locator(".repl-output")).toHaveText("42");
  await page.keyboard.type("x + 5");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#replInput")).toContainText("x + 5");
  await page.keyboard.press("Control+l");
  await expect(page.locator("#replLog")).toBeEmpty();
  await page.keyboard.press("Enter");
  await expect(page.locator(".repl-output")).toHaveText("26");
});

for (const path of [
  "kata.html?kata=string-calculator",
  "refactor.html?exercise=srp-invoice",
]) {
  test(`a direct console link works after upgrading from the old editor on ${path}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1584, height: 928 });
    // Simulate cached, pre-console modules that cannot mount the new panel.
    await page.route(
      /\/src\/(?:kata\/app|app|ui\/(?:editor|console|i18n|icons)|runtime\/(?:executor|worker|pyodide))\.js$/,
      (route) =>
        route.fulfill({
          contentType: "text/javascript",
          body: "/* old version */",
        }),
    );
    await page.goto("./" + path + "&panel=console");
    const consoleTab = page.getByRole("tab", { name: "Consola Python" });
    await expect(consoleTab).toBeVisible();
    await expect(consoleTab).toHaveAttribute("aria-selected", "true");
    await submit(page, "40+2");
    await expect(page.locator(".repl-output")).toHaveText("42");
    await page.click("#run");
    await expect(page.locator("#run")).toBeEnabled();
    await expect(page.getByRole("tab", { name: "Resultados" })).toBeVisible();
    await expect(consoleTab).toBeVisible();
    await consoleTab.click();
    await expect(page.locator(".repl-output")).toHaveText("42");
  });
}
