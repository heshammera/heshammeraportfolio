import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { siteSchema } from "../app/model.ts";
import originals from "../content/originals.json" with { type: "json" };
import projects from "../content/projects.json" with { type: "json" };
import profile from "../content/profile.json" with { type: "json" };
test("bilingual content and path constraints", () =>
  siteSchema.parse({ projects, profile }));
test("reject unsafe links and duplicate slugs", () => {
  for (const url of ["javascript:alert(1)", "http://example.net"])
    assert.equal(
      siteSchema.safeParse({ projects: [{ ...projects[0], url }], profile })
        .success,
      false,
    );
  assert.equal(
    siteSchema.safeParse({ projects: [projects[0], projects[0]], profile })
      .success,
    false,
  );
});
test("preserve the original 49 images and valid uploaded paths", () => {
  const paths = Object.values(originals).flat();
  assert.equal(paths.length, 49);
  for (const file of paths) assert.ok(existsSync(file), file);
  for (const p of projects)
    for (const file of [p.cover, ...p.images])
      if (file.startsWith("/work/"))
        assert.ok(existsSync("public" + file), file);
});
import { defaults } from "../app/model.ts";
test("custom order, visibility and theme validation", () => {
  const check = (patch) =>
    siteSchema.safeParse({
      profile,
      projects,
      design: { ...defaults, ...patch },
    }).success;
  assert.ok(
    check({
      order: [...defaults.order].reverse(),
      hidden: ["hero", "skills"],
      accent: "mint",
    }),
  );
  for (const invalid of [
    { order: ["hero"] },
    { order: defaults.order.map(() => "hero") },
    { hidden: defaults.order },
    { hidden: ["unknown"] },
    { accent: "red;" },
    { weight: 0 },
    { size: 120 },
  ])
    assert.equal(check(invalid), false);
});
test("only uploaded MP4 and https video links are accepted", () => {
  for (const video of [
    "/api/video/76f15b0b-d562-42ec-a442-6da3f2219209.mp4",
    "https://example.org/a.mp4",
    "/api/video/../demo.mp4",
    "javascript:bad",
  ]) {
    assert.equal(
      siteSchema.safeParse({ profile, projects: [{ ...projects[0], video }] })
        .success,
      !video.includes("..") && !video.startsWith("javascript"),
    );
  }
});
test("Unillustrated software drafts stay unpublished and old layouts gain a systems slot", () => {
  const draft = {
    ...projects[0],
    category: "systems",
    published: false,
    cover: "",
    images: [],
  };
  const parsed = siteSchema.parse({
    profile,
    projects: [draft],
    design: {
      ...defaults,
      order: defaults.order.filter((k) => k !== "systems"),
    },
  });
  assert.deepEqual(parsed.design.order, defaults.order);
  assert.equal(
    siteSchema.safeParse({ profile, projects: [{ ...draft, published: true }] })
      .success,
    false,
  );
  assert.equal(
    siteSchema.safeParse({
      profile,
      projects: [{ ...draft, published: true, cover: projects[0].cover }],
    }).success,
    false,
  );
});
test("A case study can be drafted without media, but unsafe image URLs remain invalid", () => {
  const d = {
    ...projects[0],
    cover: undefined,
    images: undefined,
    published: false,
  };
  assert.ok(siteSchema.safeParse({ profile, projects: [d] }).success);
  assert.equal(
    siteSchema.safeParse({
      profile,
      projects: [{ ...d, cover: "javascript:bad" }],
    }).success,
    false,
  );
});
