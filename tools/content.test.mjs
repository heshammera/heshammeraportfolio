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
