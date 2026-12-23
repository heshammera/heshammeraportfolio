import { test } from "node:test";
import assert from "node:assert/strict";
import { readFilters, suffix, matches } from "../app/archive.ts";
import projects from "../content/projects.json" with { type: "json" };
const live = projects.filter((p) => p.published);
const results = (filters) =>
  live.filter((p) => matches(p, filters)).map((p) => p.slug);
test("Both languages and Arabic spelling variants find the same case", () => {
  for (const q of [
    "موسوعة",
    "مَوسُوعَة",
    "موسـوعة",
    "QURAA",
    "التلاوات النادرة",
  ]) {
    assert.deepEqual(results({ category: "web", q }), ["quraa"]);
  }
  assert.deepEqual(results({ category: "print", q: "موسوعة" }), []);
});
test("Archive URLs round trip without including unrelated parameters", () => {
  const filters = readFilters(
    { category: "web", q: "قرآن & C++ #1", extra: "test" },
    live,
  );
  const link = suffix(filters);
  assert.deepEqual(Object.fromEntries(new URLSearchParams(link)), filters);
  assert.equal(
    suffix(readFilters({ category: "not-valid", q: " " }, live)),
    "",
  );
  assert.equal(readFilters({ q: "x".repeat(401) }, live).q.length, 100);
  assert.deepEqual(
    readFilters({ category: ["web", "print"], q: ["test", "second"] }, live),
    { category: "web", q: "test" },
  );
});
import { card } from "../app/archive.ts";
test("Cards preserve search without serializing gallery and case study text", () => {
  for (const item of live) {
    const preview = card(item);
    assert.equal(preview.count, item.images.length);
    assert.equal("images" in preview, false);
    for (const l of ["ar", "en"]) {
      assert.equal("challenge" in preview[l], false);
      assert(matches(preview, { category: item.category, q: item[l].title }));
    }
  }
});
