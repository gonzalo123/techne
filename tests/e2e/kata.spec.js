import { test, expect } from "@playwright/test";

const tests =
  'from calculator import add\n\ndef test_empty():\n    assert add("") == 0';
const zero = "def add(numbers):\n    return 0";
const solution = String.raw`def add(numbers):
    if not numbers: return 0
    if numbers.startswith("//"):
        numbers = numbers[4:].replace(numbers[2], ",")
    return sum(map(int, numbers.replace("\n", ",").split(",")))`;

async function write(page, id, code) {
  await page.locator("#" + id + " .cm-content").click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.insertText(code);
}

async function run(page, expected) {
  await page.click("#run");
  await expect(page.locator("#feedback")).toContainText(expected);
}

test.beforeEach(async ({ page }) => {
  await page.route("https://cdn.jsdelivr.net/**", (route) => route.abort());
  await page.goto("./kata.html?kata=string-calculator");
  await expect(page.locator("#runtime")).toHaveClass("ready");
});

test("red, green, refactor, compare and restore without losing notes", async ({
  page,
}) => {
  await run(page, "sin protección");
  await write(page, "tests", tests);
  await run(page, "Rojo útil");
  await page.click("#feedback .line-link");
  await expect(page.locator("#tests .cm-content")).toBeFocused();
  await write(page, "source", zero);
  await run(page, "Todo en verde");
  await page.click("#feedback button");
  await expect(page.locator("#phases .refactor")).toHaveAttribute(
    "aria-current",
    "true",
  );
  await write(page, "source", zero.replace("numbers", "text"));
  await run(page, "Todo sigue verde");
  await page.click("#write");
  await page.locator("#notebook textarea").fill("¿Para qué una clase?");
  await page.click("#history");
  await expect(page.locator(".comparison .added")).toContainText(
    "def add(text)",
  );
  await page.locator(".versions nav button").nth(1).click();
  await page.click("#restore");
  await expect(page.locator("#source")).toContainText("add(numbers)");
  await page.reload();
  await expect(page.locator("#source")).toContainText("return 0");
  await page.click("#notes");
  await expect(page.locator("#notebook textarea")).toHaveValue(
    "¿Para qué una clase?",
  );
});

test("progressive requirements and retrospectives through step six", async ({
  page,
}) => {
  let suite = tests;
  const cases = [
    ["", 0],
    ["9", 9],
    ["1,2", 3],
    ["1,2,3", 6],
    ["3\n2", 5],
    ["//;\n4;5", 9],
  ];
  await write(page, "source", solution);
  for (const [i, [value, expected]] of cases.entries()) {
    if (i)
      suite +=
        "\n\ndef test_step_" +
        i +
        "(): assert add(" +
        JSON.stringify(value) +
        ") == " +
        expected;
    await write(page, "tests", suite);
    await run(page, i ? "Verde a la primera" : "Todo en verde");
    await page.click("#advance");
    if (i % 2 === 1) {
      await expect(page.locator("#retro")).toBeVisible();
      if (i === 5) {
        await expect(page.locator("#review textarea")).toHaveCount(6);
        await page.click("#retroAchievements");
        await expect(
          page.locator("#achievementsDialog .earned strong"),
        ).toHaveText(["Test primero", "Kata completa"]);
        await page.keyboard.press("Escape");
        await expect(page.locator("#retro")).toBeVisible();
      }
      await page.click("#continue");
    }
  }
});

test("JSON round trip, new session, language and pairing", async ({ page }) => {
  await page.click("[data-lang=en]");
  await page.click("#session");
  await page.fill("#minutes", "5");
  await page.fill("#rule", "No classes");
  await page.click("#apply");
  await expect(page.locator("#turnTime")).toContainText("Switch in");
  await write(page, "tests", tests);
  await run(page, "Useful red");
  const download = page.waitForEvent("download");
  await page.click("#history");
  await page.click("#historyDialog [data-export]");
  const path = await (await download).path();
  await page.click("#historyDialog [data-close]");
  page.on("dialog", (d) => d.accept());
  await page.click("#session");
  await page.click("#restart");
  await expect(page.locator("#tests")).not.toContainText("assert");
  await page.click("#session");
  await page.setInputFiles("#upload", {
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from("{}"),
  });
  await expect(page.locator("#importError")).toContainText("Could not import");
  await page.setInputFiles("#upload", path);
  await expect(page.locator("#tests")).toContainText("assert");
  await expect(page.locator("#constraint")).toHaveText("No classes");
  await expect(page.locator("#achievements")).toContainText("1/5");
  await expect(page.locator("#feedback")).not.toContainText("Useful red");
});

test("learner tests can time out independently of the UI", async ({ page }) => {
  await write(page, "tests", "def test_forever():\n    while True: pass");
  await page.click("#run");
  await page.click("#notes");
  await expect(page.locator("#notebook")).toBeVisible();
  await expect(page.locator("#feedback")).toContainText("Tiempo agotado");
  await write(page, "tests", tests);
  await run(page, "Rojo útil");
});

test("mobile and desktop fit", async ({ page }) => {
  for (const width of [320, 375, 430, 768, 861, 1024, 1280, 1536]) {
    await page.setViewportSize({ width, height: 800 });
    for (const locator of ["body", "header", ".cycle", ".tabs"]) {
      expect(
        await page
          .locator(locator)
          .evaluate((el) => el.scrollWidth <= el.clientWidth),
        locator + " overflow at " + width,
      ).toBe(true);
    }
  }
});

test("practice clock starts on edit and respects a manual pause", async ({
  page,
}) => {
  await write(page, "tests", tests);
  await expect(page.locator("#toggle")).toHaveAttribute(
    "title",
    "Pausar cronómetro",
    { timeout: 2000 },
  );
  await expect(page.locator("#elapsed")).not.toHaveText("00:00:00");
  await page.click("#toggle");
  await write(page, "source", zero);
  await expect(page.locator("#toggle")).toHaveAttribute(
    "title",
    "Iniciar cronómetro",
  );
});

test("the meeting reminder waits for the pair to acknowledge it", async ({
  page,
}) => {
  await page.clock.install();
  await page.click("#session");
  await page.fill("#minutes", "1");
  await page.click("#apply");
  await page.clock.fastForward(61000);
  await expect(page.locator("#swap")).toBeVisible();
  await page.click("#swap button");
  await expect(page.locator("#swap")).toBeHidden();
});

test("refactoring exercises remain available from the kata menu", async ({
  page,
}) => {
  await page.click("#catalog");
  await page.click('a[href="./refactor.html"]');
  await expect(page.locator("h1")).toHaveText("La factura que lo hace todo");
  await page.click(".brand");
  await expect(page.locator("#library")).toContainText("String Calculator");
});

test("milestones open the exact change, survive reload and belong to this session", async ({
  page,
}) => {
  const progress = page.locator("#achievements");
  await expect(progress).toContainText("0/5");
  await expect(page.locator(".discussion")).toBeHidden();
  await run(page, "sin protección");
  await expect(progress).toContainText("0/5");
  await write(page, "tests", tests);
  await run(page, "Rojo útil");
  await expect(progress).toContainText("Primer rojo");
  await expect(progress).toContainText("1/5");
  await write(page, "source", zero);
  await run(page, "Todo en verde");
  await expect(page.locator(".discussion")).toBeVisible();
  await expect(page.locator("#hint")).toBeHidden();
  await expect(progress).toContainText("2/5");
  await page.click("#feedback button");
  await write(page, "source", zero + " # comment");
  await run(page, "Todo sigue verde");
  await expect(progress).toContainText("2/5");
  await write(page, "source", zero.replace("numbers", "text"));
  await run(page, "Todo sigue verde");
  await expect(progress).toContainText("3/5");
  await page.reload();
  await expect(progress).toContainText("3/5");
  await progress.click();
  const dialog = page.locator("#achievementsDialog");
  await expect(dialog.locator("li")).toHaveCount(5);
  await expect(dialog.locator("li button")).toHaveCount(3);
  await dialog.locator("li button").nth(1).click();
  await expect(page.locator(".comparison")).toContainText(
    "¿Qué parte de este cambio exigía el test?",
  );
  await expect(page.locator(".comparison .added")).toContainText("return 0");
  await expect(page.locator(".comparison .deleted").first()).toContainText(
    "pass",
  );
  await page.click("#historyDialog [data-close]");
  await expect(page.locator("#source")).toContainText("def add(text)");
  await page.click("[data-lang=en]");
  await progress.click();
  await expect(dialog).toContainText("Achievements");
  await page.keyboard.press("Escape");
  page.on("dialog", (d) => d.accept());
  await page.click("#session");
  await page.click("#restart");
  await expect(progress).toContainText("0/5");
});

test("Mars Rover starts red, offers example tests and keeps its own history", async ({
  page,
}) => {
  await page.click("#catalog");
  await page.getByRole("link", { name: "Mars Rover" }).click({ timeout: 3000 });
  await expect(page.locator("#testsFile .filebar")).toContainText(
    "test_rover.py",
  );
  await expect(page.locator("#feedback")).toContainText("test_stationary");
  await expect(page.locator("#tests")).toContainText('assert run("")');
  await run(page, "Rojo útil");
  await write(page, "source", 'def run(commands): return "0 0 N"');
  await run(page, "Todo en verde");
  await expect(page.locator("#achievements")).toContainText("2/5");
  await page.click("#advance");
  await page.click("#hint summary");
  const extra = await page.locator("#hint pre").innerText();
  await write(
    page,
    "tests",
    (await page.locator("#tests .cm-content").innerText()) + "\n\n" + extra,
  );
  await run(page, "Rojo útil");
  await page.click("[data-lang=en]");
  await expect(page.locator("#brief")).toContainText("Move forward");
  await page.click("#catalog");
  await page.locator("#kataLinks a").first().click();
  await expect(page.locator("#achievements")).toContainText("0/5");
  await page.goto("./?kata=mars-rover");
  await expect(page.locator("#tests")).toContainText("test_forward");
  await expect(page.locator("#achievements")).toContainText("3/5");
});
