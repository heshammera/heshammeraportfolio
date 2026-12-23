import sharp from "sharp";
import { mkdir, readFile } from "node:fs/promises";
const sources = JSON.parse(await readFile("content/originals.json", "utf8"));
await mkdir("public/generated", { recursive: true });
for (const [slug, group] of Object.entries({
  ...sources,
  portrait: ["hesham-portrait.jpg"],
})) {
  for (const [i, file] of group.entries()) {
    const base = "public/generated/" + slug + "-" + i;
    await sharp(file)
      .rotate()
      .resize({ width: 1680, withoutEnlargement: true })
      .webp({ quality: 87 })
      .toFile(base + ".webp");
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
