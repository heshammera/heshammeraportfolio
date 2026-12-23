import { readFile } from "node:fs/promises";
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
      "/ar/projects",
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
  await page.goto(base + "/ar/projects?category=web");
  await page.getByRole("searchbox").fill("موسوعة");
  await page.locator("article").first().waitFor();
  await page.waitForFunction(
    () => document.querySelectorAll("article").length === 1,
  );
  await page.locator(".language").click();
  await page.waitForURL(
    (url) =>
      url.pathname === "/projects" && url.searchParams.get("q") === "موسوعة",
  );
  assert.equal(await page.locator("article").count(), 1);
  await page.locator("article .detail").click();
  await page.locator(".language").click();
  await page.getByText("العودة للنتائج").click();
  assert.equal(await page.getByRole("searchbox").inputValue(), "موسوعة");
  await page.getByText("مسح الفلاتر").click();
  assert.equal(
    await page.locator("article").count(),
    projects.filter((p) => p.published).length,
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator(".hamburger").click();
  await page.keyboard.press("Tab");
  assert.ok(
    await page
      .locator(".menu a")
      .first()
      .evaluate((a) => document.activeElement === a),
  );
  await page.keyboard.press("Escape");
  assert.equal(await page.locator(".menu").isVisible(), false);
  await page.setViewportSize({ width: 1366, height: 850 });
  const nav = await page.locator("nav").boundingBox(),
    logo = await page.locator(".logo").boundingBox();
  assert.ok(Math.abs(nav.x + nav.width - logo.x - logo.width) < 1);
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
  await page.getByRole("button", { name: "Mobile" }).click();
  assert.equal(await page.locator("iframe").count(), 0);
  await page.route("https://semsema-store-sable.vercel.app/**", (route) =>
    route.fulfill({ contentType: "text/html", body: "<p>Preview</p>" }),
  );
  await page.getByRole("button", { name: "Live preview" }).click();
  await page.frameLocator("iframe").getByText("Preview").waitFor();
  assert.ok((await page.locator("iframe").boundingBox()).width <= 360);
  await page.getByRole("button", { name: "Desktop" }).click();
  assert.ok((await page.locator("iframe").boundingBox()).width > 700);
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok((await page.locator("iframe").boundingBox()).width >= 1024);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.getByRole("button", { name: "Show screenshots" }).click();
  assert.equal(await page.locator("iframe").count(), 0);
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(base + "/ar/projects/social");
  await page.locator(".thumbs button").nth(2).click();
  assert.match(
    await page.locator(".frame img").getAttribute("src"),
    /social-2/,
  );
  assert.equal(await page.locator("iframe").count(), 0);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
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
  const official = "/Hesham-Mera-Graphic-Designer-CV.docx";
  const source = await readFile("public" + official);
  for (const path of ["/", "/ar", "/cv", "/ar/cv"]) {
    await page.goto(base + path);
    const link = page.locator("a[download]");
    assert.equal(await link.getAttribute("href"), official);
    const first = await page.locator("#experience .line").first().innerText();
    assert.match(first, /Freelance|عمل حر/);
    const past = await page.locator("#experience .line").nth(1).innerText();
    assert.match(past, /2019 — 2026/);
    assert.match(past, /New Cairo Pack/);
    const pending = page.waitForEvent("download");
    await link.click();
    const download = await pending;
    assert.equal(download.suggestedFilename(), official.slice(1));
    assert.deepEqual(await readFile(await download.path()), source);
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
  for (const lang of ["", "/ar"]) {
    await page.goto(base + lang + "/");
    for (const id of ["experience", "skills"]) {
      await page.locator('#about a[href="#' + id + '"]').click();
      await page.waitForURL((url) => url.hash === "#" + id);
      assert.equal(await page.locator("#" + id).count(), 1);
    }
    assert.ok(await page.locator(".timeline .line").count());
    assert.ok(await page.locator(".expertise li").count());
    for (const link of await page.locator(".samples a, .expertise a").all()) {
      const path = await link.getAttribute("href");
      assert.ok(path.startsWith(lang + "/projects"));
      assert.equal((await page.request.get(base + path)).status(), 200);
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    "Passed responsive layouts, bilingual routes, assets, filters, modal, API guard and SEO routes.",
  );
} finally {
  await browser.close();
}
