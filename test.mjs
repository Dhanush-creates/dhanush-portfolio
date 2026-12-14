import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const p = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  p.on("pageerror", (e) => {
    console.error(e);
    errors.push(e.message);
  });
  await p.route("https://api.github.com/**", (r) => r.abort());
  p.setDefaultTimeout(4000);
  const root = "http://localhost:4173/";
  await p.addInitScript(() => {
    localStorage.theme = "light";
  });
  await p.goto(root);
  await p.waitForSelector("h1");
  await p.evaluate(() => document.fonts.ready);
  for (const width of [1440, 798, 375, 320, 1024]) {
    await p.setViewportSize({ width, height: 880 });
    for (let i = 0; i < 2; i++) {
      if (width === 1440 || width === 375)
        await p.screenshot({
          path: "preview-" + width + i + ".jpg",
          quality: 78,
        });
      assert(
        await p.evaluate(() => document.body.scrollWidth <= innerWidth),
        "overflow " + width,
      );
      await p.emulateMedia({ colorScheme: i ? "light" : "dark" });
      assert.equal(
        await p.evaluate(() => getComputedStyle(document.body).backgroundColor),
        "rgb(10, 17, 33)",
      );
      assert.equal(await p.locator("header [aria-label*=theme]").count(), 0);
    }
  }
  await p.locator(".deck").click();
  await p.waitForSelector('[aria-label="Show original photo"]');
  await p.locator(".switch").click();
  await p.locator(".actions a").first().click();
  await p.locator(".filters button").nth(1).click();
  assert.equal(await p.locator(".project").count(), 2);
  await p.locator(".project").first().click();
  await p.waitForSelector(".detail");
  for (const route of [
    "projects/1",
    "projects/2",
    "experience/0",
    "experience/1",
    "research/0",
    "research/1",
    "gallery",
    "honors/0",
  ]) {
    await p.goto(root + "#/" + route);
    await p.waitForFunction(
      (route) =>
        document.querySelector(".detail h1") && location.hash === "#/" + route,
      route,
    );
    await p.waitForTimeout(120);
    assert(!(await p.getByText("Page unavailable").count()));
  }
  const pdf = await p.request.get(root + "SafeKII-202541114806A.pdf");
  assert.equal((await pdf.body()).slice(0, 4).toString(), "%PDF");
  await p.goto(root + "#/admin");
  await p.waitForSelector(".admin");
  const offline = new URL("./offline/index.html", import.meta.url);
  await p.goto(offline.href);
  await p.waitForSelector(".deck");
  assert(
    await p.evaluate(
      () => document.querySelector(".deck img").naturalWidth === 276,
    ),
  );
  await p.locator(".deck").click();
  await p.waitForSelector('[aria-label="Show original photo"]');
  await p.getByRole("link", { name: "Explore projects" }).click();
  await p.locator(".project").first().click();
  await p.waitForSelector(".detail");
  const mobile = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  mobile.setDefaultTimeout(5000);
  mobile.on("pageerror", (e) => errors.push(e.message));
  await mobile.route("https://api.github.com/**", (r) => r.abort());
  await mobile.goto(root);
  await mobile.locator(".mobile").tap();
  await mobile.locator("nav a").last().tap();
  assert.equal(await mobile.locator("nav.visible").count(), 0);
  await mobile.locator(".brand").tap();
  await mobile.locator(".deck").scrollIntoViewIfNeeded();
  const box = await mobile.locator(".deck").boundingBox();
  const session = await mobile.context().newCDPSession(mobile);
  for (const [type, x] of [
    ["touchStart", 0.8],
    ["touchMove", 0.4],
    ["touchMove", 0.2],
    ["touchEnd", 0],
  ]) {
    await session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: x
        ? [{ x: box.x + box.width * x, y: box.y + box.height / 2 }]
        : [],
    });
  }
  await mobile.waitForSelector('[aria-label="Show original photo"]');
  await mobile.locator(".switch").tap();
  await mobile.waitForSelector('[aria-label="Show illustrated portrait"]');
  for (const width of [320, 360, 390, 430]) {
    await mobile.setViewportSize({ width, height: 760 });
    for (const route of [
      "contact",
      "/projects/2",
      "/experience/1",
      "/research/0",
      "/gallery",
      "home",
    ]) {
      await mobile.goto(root + "#" + route);
      await mobile.waitForSelector(
        route.startsWith("/") ? ".detail" : "#contact",
      );
      assert(
        await mobile.evaluate(() => document.body.scrollWidth <= innerWidth),
        width + " " + route,
      );
    }
  }
  await mobile.locator("header .small").tap();
  await mobile.locator("form input[name=from_name]").fill("Test");
  assert.equal(
    await mobile
      .locator("form input[name=from_name]")
      .evaluate((el) => getComputedStyle(el).fontSize),
    "16px",
  );
  console.log(
    "Mobile menu, touch swipe, small screen pages and contact inputs passed",
  );
  assert.equal(errors.length, 0);
  console.log(
    "Passed public routes, fixed dark theme, filters, portrait, patent PDF, admin gate",
  );
} finally {
  await browser.close();
}
