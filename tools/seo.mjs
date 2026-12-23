import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
const base = process.env.TEST_ORIGIN || "http://127.0.0.1:3000";
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/);
const xml = await (await fetch(base + "/sitemap.xml")).text();
const paths = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(
  (m) => new URL(m[1]).pathname,
);
assert(paths.includes("/ar") && !paths.includes("/ar/"));
const descriptions = new Set();
for (const path of paths) {
  const res = await fetch(base + path, { redirect: "manual" });
  assert.equal(res.status, 200, path);
  const html = await res.text();
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
  assert(canonical, path);
  assert.equal(new URL(canonical[1]).pathname, path);
  assert.match(html, /name="twitter:image"/);
  if (path.includes("/projects/")) {
    const graph = JSON.parse(
      html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1],
    )["@graph"];
    assert.equal(graph[0].url, canonical[1]);
    assert.equal(graph[1].itemListElement[2].item, canonical[1]);
    assert.equal(graph[0].inLanguage, path.startsWith("/ar/") ? "ar" : "en");
  } else
    descriptions.add(html.match(/name="description" content="([^"]+)"/)[1]);
}
assert.equal(descriptions.size, 6);
console.log(
  paths.length,
  "canonical pages, localized metadata, case study breadcrumbs passed",
);
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
try {
  const page = await b.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(6000);
  const images = [];
  page.on("request", (r) => {
    if (r.resourceType() === "image") images.push(new URL(r.url()).pathname);
  });
  await page.goto(base + "/ar/projects/gedo-nahnooh", {
    waitUntil: "networkidle",
  });
  const frame = page.locator(".frame");
  await frame.scrollIntoViewIfNeeded();
  assert(images.includes("/generated/outdoor-3-preview.webp"));
  assert(!images.includes("/generated/outdoor-3.webp"));
  await frame.click();
  await page.locator("dialog img").evaluate((img) => img.decode());
  assert(images.includes("/generated/outdoor-3.webp"));
  await page.goto(base + "/ar/projects/social");
  await page.locator(".frame").click();
  await page.locator("dialog img").evaluate((img) => {
    const touch = (name, x) => {
      const t = new Touch({
        identifier: 1,
        target: img,
        clientX: x,
        clientY: 200,
      });
      img.dispatchEvent(
        new TouchEvent(name, {
          bubbles: true,
          touches: name === "touchstart" ? [t] : [],
          changedTouches: [t],
        }),
      );
    };
    touch("touchstart", 85);
    touch("touchend", 250);
  });
  await page.locator('dialog img[src$="social-1.webp"]').waitFor();
  assert(
    await page.evaluate(
      () => document.querySelector("dialog").scrollWidth <= innerWidth,
    ),
  );
  console.log("Mobile preview, full image on demand and RTL swipe passed");
} finally {
  await b.close();
}
