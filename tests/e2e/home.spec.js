import { test, expect } from "@playwright/test";

test("the footer credits the author and keeps all three links in both languages", async ({
  page,
}) => {
  await page.goto("./");
  const footer = page.getByRole("contentinfo");
  for (const [lang, credit] of [
    ["es", "Hecho por gonzalo123 para los Katayunos"],
    ["en", "Made by gonzalo123 for Katayunos"],
  ]) {
    await page.click(`[data-lang="${lang}"]`);
    await expect(footer).toContainText(credit, { timeout: 2000 });
    for (const [name, url] of [
      ["GitHub", "https://github.com/gonzalo123/techne"],
      ["Blog", "https://gonzalo123.com"],
      ["X", "https://x.com/gonzalo123"],
    ]) {
      const link = footer.getByRole("link", { name, exact: true });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute("href", url);
    }
  }
});

test("the introduction and catalog work without Python or external requests", async ({
  page,
}) => {
  const heavy = [];
  page.on("request", (r) => {
    const url = new URL(r.url());
    if (
      url.hostname !== "127.0.0.1" ||
      /pyodide|codemirror|contract\.py/i.test(url.pathname)
    )
      heavy.push(url.href);
  });
  await page.goto("./");
  await expect(page.locator("h1")).toContainText("Python", { timeout: 3000 });
  await expect(page.locator("#start")).toHaveAttribute(
    "href",
    /kata=string-calculator/,
  );
  const links = page.locator("#library a");
  const katas = await (await page.request.get("./katas/catalog.json")).json();
  const { exercises } = await (
    await page.request.get("./exercises/catalog.json")
  ).json();
  await expect(links).toHaveCount(katas.length + exercises.length);
  await page.click('[data-filter="kata"]');
  await expect(links).toHaveCount(katas.length);
  await page.click('[data-lang="en"]');
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(links).toHaveCount(katas.length);
  await page.click('[data-filter="exercise"]');
  await expect(links).toHaveCount(exercises.length);
  const observer = links.filter({ hasText: "Katayuno notifications" });
  await expect(observer).toBeVisible();
  for (const id of ["how", "why"]) {
    await page.click("#" + id);
    await expect(page.locator("dialog[open]")).toBeVisible();
    await page.keyboard.press("Escape");
  }
  expect(heavy).toEqual([]);
  await page.route("https://cdn.jsdelivr.net/**", (r) => r.abort());
  await observer.click();
  await expect(page.locator("h1")).toHaveText("Katayuno notifications");
  await page.click(".brand");
  await expect(page.locator("#start")).toContainText("Start");
});

test("returning learners can resume the last edited kata or refactoring", async ({
  page,
}) => {
  await page.route("https://cdn.jsdelivr.net/**", (r) => r.abort());
  await page.goto("./?kata=mars-rover");
  await expect(page.locator("h1")).toHaveText("Mars Rover");
  await page.locator("#source .cm-content").click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.insertText("# rover draft");
  await page.click("a.brand");
  await expect(page.locator("#start")).toContainText("Continuar");
  await page.click("#start");
  await expect(page.locator("#source")).toContainText("# rover draft");
  await page.click(".brand");
  await page.locator('#library a[href*="ocp-discounts"]').click();
  await page.locator("#editor .cm-content").click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.insertText("# discount draft");
  await page.click(".brand");
  await expect(page.locator("#start")).toHaveAttribute(
    "href",
    /exercise=ocp-discounts/,
  );
  await page.click("#start");
  await expect(page.locator("#editor")).toContainText("# discount draft");
});

test("home fits narrow screens and the demo returns to the editor", async ({
  page,
}) => {
  await page.goto("./");
  for (const width of [320, 375, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    for (const code of ["en", "es"]) {
      await page.click('[data-lang="' + code + '"]');
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
    }
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.click("#menu");
  await page.click("#how");
  await expect(page.locator("dialog")).toContainText(
    "desarrollo guiado por tests",
  );
  await page.keyboard.press("Escape");
  await expect(page.locator("#menu")).toBeFocused();
  await page.click("#demo");
  await expect(page.locator("#counter")).toHaveText("01 / 09");
  await page.route("https://cdn.jsdelivr.net/**", (r) => r.abort());
  await page.click(".exit");
  await expect(page.locator("#tests")).toContainText("test_empty_string");
});

test("the headline types once without moving the actions, then the prompt follows the mouse", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("./");
  const heading = page.locator("#headline");
  await expect(heading).toHaveAccessibleName(
    "Practica Python. Entrena tu criterio.",
  );
  const animation = await heading.evaluateHandle((el) =>
    el
      .getAnimations({ subtree: true })
      .find((a) => a.animationName === "type-line"),
  );
  expect(await animation.evaluate((a) => Boolean(a))).toBe(true);
  await animation.evaluate((a) => {
    a.pause();
    a.currentTime = 480;
  });
  await page.evaluate(() => document.fonts.ready);
  const position = await page.locator("#start").boundingBox();
  await animation.evaluate((a) => a.finish());
  expect(await page.locator("#start").boundingBox()).toEqual(position);
  const prompt = page.locator(".art .prompt");
  const transform = () =>
    prompt.evaluate((el) => getComputedStyle(el).transform);
  const resting = await transform();
  await page.mouse.move(150, 160);
  await expect.poll(transform).not.toBe(resting);
  await page.mouse.move(10, 10);
  await expect.poll(transform).toBe(resting);
  await page.click('[data-lang="en"]');
  await expect(heading).toHaveAccessibleName(
    "Practise Python. Hone your judgement.",
  );
  expect(
    await heading.evaluate((el) =>
      el
        .getAnimations({ subtree: true })
        .some((a) => a.animationName === "type-line"),
    ),
  ).toBe(false);
});

test("reduced motion shows the complete, still hero", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");
  await page.mouse.move(150, 160);
  await expect(page.locator(".art .prompt")).toHaveCSS("transform", "none", {
    timeout: 1500,
  });
  await expect(page.locator("#headline")).toHaveAccessibleName(
    "Practica Python. Entrena tu criterio.",
  );
  expect(
    await page
      .locator(".hero")
      .evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBe(0);
});
