import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
const base = process.env.TEST_ORIGIN;
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/);
assert.equal(process.env.DISPOSABLE_DATABASE, "yes");
const secret = process.env.PORTFOLIO_ADMIN_PASSWORD;
assert.ok(secret?.length >= 24);
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.setDefaultTimeout(7000);
  page.on("dialog", (d) => d.accept());
  const api = base + "/api/admin";
  assert.equal((await page.request.get(api)).status(), 401);
  const headers = { Authorization: "Bearer " + secret };
  const data = async () =>
    await (await page.request.get(api, { headers })).json();
  const original = (await data()).body;
  for (const ext of ["pdf", "docx"]) {
    const bytes = await readFile(
      "public/" +
        (ext === "pdf"
          ? "Hesham-Mera-en.pdf"
          : "Hesham-Mera-Graphic-Designer-CV.docx"),
    );
    const url = api + "?resume=" + ext;
    assert.equal((await page.request.post(url, { data: bytes })).status(), 403);
    assert.equal(
      (await page.request.post(url, { headers, data: "bad" })).status(),
      422,
    );
    const uploaded = await page.request.post(url, { headers, data: bytes });
    assert.equal(uploaded.status(), 200);
    const res = await page.request.get(base + (await uploaded.json()).path);
    assert.deepEqual(await res.body(), bytes);
    assert.match(res.headers()["content-disposition"], /attachment/);
  }
  await page.goto(base + "/admin");
  await page.locator("[name=key]").fill(secret);
  await page.locator(".login button").click();
  await page.locator(".metrics").waitFor();
  const tab = (i) => page.locator(".tabs button").nth(i).click();
  const save = async () => {
    const saved = page.waitForResponse(
      (r) => r.url() === api && r.request().method() === "PUT",
    );
    await page.locator(".actions-bar .primary").click();
    assert.equal((await saved).status(), 200);
    await page.getByText("تم الحفظ", { exact: false }).waitFor();
  };
  const backup = page.waitForEvent("download");
  await page.locator(".actions-bar button").last().click();
  const path = await (await backup).path();
  for (const width of [320, 390, 768, 1366]) {
    await page.setViewportSize({ width, height: 830 });
    for (const i of [0, 1, 2, 3, 4]) {
      await tab(i);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        width + " section " + i,
      );
      if (process.env.STUDIO_PREVIEWS && [0, 2].includes(i))
        await page.screenshot({
          path: join(process.env.STUDIO_PREVIEWS, width + "-" + i + ".jpg"),
        });
    }
  }
  await tab(1);
  await page
    .locator('button[aria-label="تأخير الصورة 1"]')
    .first()
    .waitFor({ state: "attached" });
  await page.locator("details button").nth(1).click();
  await page.locator('button[aria-label="تأخير الصورة 1"]').click();
  await tab(2);
  await page.getByLabel("البريد").first().fill("studio@example.org");
  await page
    .getByLabel("عنوان الرئيسية لمحركات البحث · الإنجليزية")
    .fill("Studio preview");
  await page
    .getByLabel("عنوان الرئيسية لمحركات البحث · العربية")
    .fill("تجربة المعاينة");
  await page
    .locator(".profile-form input[type=file]")
    .last()
    .setInputFiles("public/Hesham-Mera-en.pdf");
  await page.getByText(/تم الرفع/).waitFor();
  await save();
  const updated = (await data()).body;
  assert.equal(updated.profile.email, "studio@example.org");
  assert.match(updated.profile.cvPath, /\.pdf$/);
  assert.equal(updated.projects[1].images[0], original.projects[1].images[1]);
  const home = await page.request.get(base + "/");
  const html = await home.text();
  assert.ok(
    html.includes(updated.profile.cvPath) && html.includes("Studio preview"),
  );
  await tab(4);
  await page.locator("input[type=file]").setInputFiles(path);
  await page.getByText(/تم تحميل المسودة/).waitFor();
  await save();
  assert.deepEqual((await data()).body, original);
  await page.getByText("تسجيل الخروج").click();
  await page.locator(".login").waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "Studio login, responsive panels, CV uploads, SEO, media order, save, restore and logout passed.",
  );
} finally {
  await browser.close();
}
