import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const base = process.env.TEST_ORIGIN || "http://127.0.0.1:3000";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
try {
  for (const lang of ["en", "ar"]) {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    await page.goto(base + (lang === "ar" ? "/ar" : "/"));
    await page.evaluate(() => document.fonts.ready);
    const button = page.locator(".specialties button");
    assert.equal(await button.isVisible(), false);
    assert.equal(
      await page.locator(".hero .download").getAttribute("href"),
      "/Hesham-Mera-Graphic-Designer-CV.docx",
    );
    assert.equal(
      await page.locator(".hero .primary").getAttribute("href"),
      "#projects",
    );
    for (const [width, height] of [
      [320, 650],
      [390, 844],
      [768, 920],
      [1366, 820],
      [1200, 800],
    ]) {
      await page.setViewportSize({ width, height });
      const photo = await page.locator(".hero-art").boundingBox();
      const name = await page.locator("h1").boundingBox();
      const actions = await page.locator(".hero .actions").boundingBox();
      if (width < 680) {
        assert.ok(Math.abs(photo.x + photo.width / 2 - width / 2) < 1);
        assert.ok(
          photo.width >= width * 0.8 && photo.y + photo.height <= name.y + 1,
        );
        assert.ok(actions.y + actions.height <= height);
      }
      if (process.env.HERO_PREVIEWS)
        await page.screenshot({
          path: process.env.HERO_PREVIEWS + "/" + lang + width + ".jpg",
          quality: 88,
        });
      if (process.env.UPDATE_SHARE === "1" && lang === "en" && width === 1200)
        await page.screenshot({
          path: "public/share.jpg",
          clip: { x: 0, y: 78, width: 1200, height: 630 },
          quality: 92,
        });
    }
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.waitForFunction(
      () =>
        document.querySelector(".specialties span:last-child").textContent
          .length <= 4,
      null,
      { timeout: 8500 },
    );
    await button.click();
    await page.waitForFunction(
      () =>
        document.querySelector(".specialties .still")?.textContent.length > 8,
    );
    const paused = await page.locator(".specialties .still").innerText();
    await page.waitForTimeout(250);
    assert.equal(await page.locator(".specialties .still").innerText(), paused);
    await button.click();
    await page.waitForFunction(
      () => !document.querySelector(".specialties .still"),
    );
    await page.close();
  }
  console.log("Hero layout, CV links, pause and reduced motion passed.");
} finally {
  await browser.close();
}
