import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import projects from "../content/projects.json" with { type: "json" };
const base = process.env.TEST_ORIGIN || "http://127.0.0.1:3000";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("response", (r) => {
  if (r.status() >= 400 && r.url() !== base + "/projects/does-not-exist")
    errors.push(r.url() + " " + r.status());
});
try {
  for (const width of [320, 390, 768, 1366]) {
    await page.setViewportSize({ width, height: 850 });
    for (const path of [
      "/",
      "/ar",
      "/projects",
      "/ar/projects/quraa",
      "/cv",
      "/ar/cv",
    ]) {
      const res = await page.goto(base + path);
      assert.equal(res.status(), 200, path);
      await page.evaluate(() => document.fonts.ready);
      const cairo = await page.evaluate(() => {
        const family = "Cairo Variable";
        const loaded = [...document.fonts].some(
          (face) => face.family.includes(family) && face.status === "loaded",
        );
        return (
          loaded &&
          [
            ...document.querySelectorAll(
              "body,h1,h2,h3,nav a,button,input,textarea,select",
            ),
          ].every((el) => getComputedStyle(el).fontFamily.includes(family))
        );
      });
      assert.ok(cairo, "Cairo typography on " + path);
      assert.equal(
        await page.locator("html").getAttribute("dir"),
        path.startsWith("/ar") ? "rtl" : "ltr",
      );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + " " + width,
      );
    }
  }
  await page.goto(base + "/projects");
  await page.getByRole("searchbox").fill("SemSema");
  await page.waitForFunction(
    () => document.querySelectorAll("article").length === 1,
  );
  await page.locator("article .detail").click();
  assert.equal(
    await page.locator(".live").getAttribute("href"),
    "https://semsema-store-sable.vercel.app",
  );
  await page.getByRole("button", { name: "Mobile" }).click();
  assert.match(await page.locator(".frame img").getAttribute("src"), /mobile/);
  await page.locator(".frame").click();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Escape");
  assert.equal(await page.locator("dialog").isVisible(), false);
  for (const p of projects.filter((p) => p.published)) {
    for (const l of ["", "/ar"])
      assert.equal(
        (await page.request.get(base + l + "/projects/" + p.slug)).status(),
        200,
        p.slug,
      );
    for (const path of [p.cover, ...p.images])
      if (path.startsWith("/"))
        assert.equal((await page.request.get(base + path)).status(), 200, path);
  }
  for (const path of [
    "/robots.txt",
    "/sitemap.xml",
    "/admin",
    "/share.jpg",
    "/Hesham-Mera-en.pdf",
    "/Hesham-Mera-ar.pdf",
  ])
    assert.equal((await page.request.get(base + path)).status(), 200, path);
  assert.equal(
    (await page.request.get(base + "/projects/does-not-exist")).status(),
    404,
  );
  assert.equal((await page.request.get(base + "/api/admin")).status(), 401);
  assert.deepEqual(errors, []);
  console.log(
    "Passed responsive layouts, bilingual routes, assets, filters, modal, API guard and SEO routes.",
  );
} finally {
  await browser.close();
}
