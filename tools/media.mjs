import sharp from "sharp";
import { mkdir, readFile, writeFile } from "node:fs/promises";
const variants = {};
const sources = JSON.parse(await readFile("content/originals.json", "utf8"));
await mkdir("public/generated", { recursive: true });
for (const [slug, group] of Object.entries({
  ...sources,
  portrait: ["hesham-portrait.jpg"],
})) {
  for (const [i, file] of group.entries()) {
    const base = "public/generated/" + slug + "-" + i;
    const original = await sharp(file)
      .rotate()
      .resize({ width: 1680, withoutEnlargement: true })
      .webp({ quality: 87 })
      .toFile(base + ".webp");
    if (slug !== "portrait") {
      const small = await sharp(file)
        .rotate()
        .resize({ width: 800, withoutEnlargement: true })
        .webp({ quality: 81 })
        .toFile(base + "-preview.webp");
      const src = base.slice(6);
      variants[src + ".webp"] = {
        width: original.width,
        height: original.height,
        preview:
          small.width < original.width && small.size < original.size
            ? src + "-preview.webp"
            : src + ".webp",
      };
    }
    if (slug !== "portrait")
      await sharp(file)
        .rotate()
        .resize({
          width: 200,
          height: 148,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 76 })
        .toFile(base + "-thumb.webp");
    if (i === 0)
      await sharp(file)
        .rotate()
        .resize(800, 520, { position: "north" })
        .webp({ quality: 83 })
        .toFile(base + "-cover.webp");
  }
}

// Preserve the full vertical composition for the film poster.
await sharp(sources.outdoor[3])
  .rotate()
  .resize({ height: 860, withoutEnlargement: true })
  .webp({ quality: 86 })
  .toFile("public/generated/gedo-nahnooh-cover.webp");

// Small card assets never replace the full artwork used by the lightbox.
const projects = JSON.parse(await readFile("content/projects.json", "utf8"));
await Promise.all(
  projects.map(async ({ cover }) => {
    if (!/^\/(work|generated)\/[\w-]+\.webp$/.test(cover)) return;
    const name = cover.split("/").pop();
    await sharp("public" + cover)
      .resize({
        width: 720,
        height: 660,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 79 })
      .toFile("public/generated/card-" + name);
    variants[cover] = { ...variants[cover], card: "/generated/card-" + name };
  }),
);

await writeFile("app/variants.json", JSON.stringify(variants));
