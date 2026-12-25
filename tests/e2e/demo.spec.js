import { test, expect } from "@playwright/test";

test("the guided demo runs locally, votes and preserves practice data", async ({
  page,
}) => {
  const external = [],
    errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (r) => {
    if (new URL(r.url()).hostname !== "127.0.0.1") external.push(r.url());
  });
  await page.addInitScript(() => {
    localStorage.setItem(
      "techne:v1:kata:string-calculator:v1",
      JSON.stringify({ draft: "katayuno" }),
    );
    localStorage.setItem("techne:v1:lang", '"es"');
  });
  await page.goto("./demo.html");
  const ready = page.locator("#next");
  const summary = page.locator("#summary");
  await expect(page.locator("#feedback")).toContainText("Resultado None");
  await expect(page.locator("#tests .cm-content")).toHaveAttribute(
    "contenteditable",
    "false",
  );
  for (const [index, count] of [
    "0/1",
    "1/1",
    "1/2",
    "2/2",
    "2/3",
    "3/3",
    "3/3",
  ].entries()) {
    if (index) await ready.click();
    await expect(summary).toContainText(count);
    const earned = [1, 2, 3, 3, 3, 3, 4][index];
    await expect(page.locator("#achievementCount")).toContainText(
      earned + "/5",
    );
    await expect(ready).toBeEnabled();
  }
  await page.click("#compare");
  await expect(page.locator(".added")).toContainText(["parts =", "return sum"]);
  await page.keyboard.press("Escape");
  const production = await page.locator("#source .cm-content").innerText();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".poll")).toBeVisible();
  await page.click(".poll .green");
  await ready.click();
  await expect(summary).toContainText("4/4");
  await expect(page.locator("#feedback")).toContainText("Acertaste");
  expect(await page.locator("#source .cm-content").innerText()).toBe(
    production,
  );
  await page.click("[data-lang=en]");
  await expect(page.locator("h1")).toHaveText("Four without changing the sum");
  await ready.click();
  await expect(summary).toContainText("0/1");
  expect(await page.evaluate(() => ({ ...localStorage }))).toEqual({
    "techne:v1:kata:string-calculator:v1": '{"draft":"katayuno"}',
    "techne:v1:lang": '"es"',
  });
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
});

test("auto playback waits for the interpreter and manual actions pause it", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("./demo.html?play=1");
  await expect(page.locator("#auto")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#summary")).toContainText("0/1");
  await page.clock.fastForward(9000);
  await expect(page.locator("#summary")).toContainText("1/1");
  await page.keyboard.press("Space");
  await page.clock.fastForward(20000);
  await expect(page.locator("#counter")).toHaveText("02 / 09");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("#counter")).toHaveText("01 / 09");
  await expect(page.locator("#auto")).toHaveAttribute("aria-pressed", "false");
});

test("demo entry, responsive layout and return to the saved exercise", async ({
  page,
}) => {
  await page.route("https://cdn.jsdelivr.net/**", (route) => route.abort());
  await page.goto("./kata.html?kata=string-calculator");
  await expect(page.locator("#runtime")).toHaveClass("ready");
  await page.locator("#tests .cm-content").click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.insertText("# untouched draft");
  await page.click(".demo-link");
  await expect(page.locator("#summary")).toContainText("0/1");
  for (const width of [320, 390, 768, 900, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    for (const selector of ["body", "header", ".controls"]) {
      expect(
        await page
          .locator(selector)
          .evaluate((el) => el.scrollWidth <= el.clientWidth),
        selector + " at " + width,
      ).toBe(true);
    }
  }
  await page.click(".exit");
  await expect(page.locator("#tests")).toContainText("# untouched draft");
});

test("the demo reconstructs evidence on jumps and pauses for discussion", async ({
  page,
}) => {
  await page.goto("./demo.html?play=1");
  const award = page.locator("#achievements");
  const board = page.locator("#achievementsDialog");
  const diff = page.locator("#diff");
  await expect(award).toContainText("Primer rojo");
  await award.click();
  await expect(page.locator("#auto")).toHaveAttribute("aria-pressed", "false");
  await expect(board.locator("li.earned")).toHaveCount(1);
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#counter")).toHaveText("01 / 09");
  await board.locator("li button").first().click();
  await expect(diff.locator("h3")).toHaveText("test_calculator.py");
  await expect(diff).toContainText('assert add("") == 0');
  await expect(diff).toContainText("¿Qué defecto detecta");
  await page.keyboard.press("Escape");
  await expect(board).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator("#timeline button").nth(7).click();
  await expect(page.locator(".poll")).toBeVisible();
  await expect(award).toContainText("4/5");
  await page.click(".poll .red");
  await award.click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".poll .red")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.click("#next");
  await expect(page.locator("#summary")).toContainText("4/4");
  await expect(award).toContainText("Retrospectiva");
  await award.click();
  await expect(board.locator("li.earned strong")).toHaveText([
    "Primer rojo",
    "Del rojo al verde",
    "Refactor en verde",
    "Test primero",
  ]);
  await expect(board.locator("li").last()).toContainText("Pendiente");
  await board.locator("li button").nth(2).click();
  await expect(diff.locator("h3")).toHaveText("calculator.py");
  await expect(diff.locator(".added")).toContainText(["parts =", "return sum"]);
  await expect(diff).toContainText("¿Qué se entiende mejor");
  await expect(diff.locator("#restore")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await page.locator("#timeline button").nth(1).click();
  await expect(award).toContainText("2/5");
  await page.click("[data-lang=en]");
  await expect(award).toContainText("Red to green");
  await award.click();
  await expect(board.locator("li.earned")).toHaveCount(2);
  await board.locator("li button").nth(1).click();
  await expect(diff).toContainText("Which part of this change");
  expect(await page.evaluate(() => ({ ...localStorage }))).toEqual({});
});
