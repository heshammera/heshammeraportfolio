import { chromium } from "@playwright/test";
const origin = process.env.TEST_ORIGIN || "http://127.0.0.1:3000";
const canonical =
  process.env.SITE_URL || "https://heshammeraportfolio.vercel.app";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
});
try {
  const page = await browser.newPage();
  for (const lang of ["en", "ar"]) {
    const response = await page.goto(
      origin + (lang === "ar" ? "/ar" : "") + "/cv",
    );
    if (!response.ok()) throw Error("CV unavailable");
    await page.evaluate(async (base) => {
      await document.fonts.ready;
      for (const link of document.querySelectorAll('a[href^="/"]'))
        link.href = base + link.getAttribute("href");
    }, canonical);
    await page.pdf({
      path: "public/Hesham-Mera-" + lang + ".pdf",
      format: "A4",
      margin: { left: "15mm", right: "15mm", top: "18mm", bottom: "18mm" },
      scale: 1.13,
    });
  }
} finally {
  await browser.close();
}
