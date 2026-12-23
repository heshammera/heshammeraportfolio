import type { Project } from "./model";
export type Filters = { category: string; q: string };
export type Search = Record<string, string | string[] | undefined>;
export function readFilters(params: Search, projects: Project[]): Filters {
  const first = (v: Search[string]) => (Array.isArray(v) ? v[0] : v) || "";
  const category = first(params.category);
  return {
    category: projects.some((p) => p.category === category) ? category : "",
    q: first(params.q).slice(0, 100),
  };
}
export function suffix({ category, q }: Filters) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (q.trim()) params.set("q", q);
  return params.size ? "?" + params.toString() : "";
}
function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\p{M}ـ]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}
export function card({
  category,
  slug,
  url,
  status,
  stack,
  cover,
  images,
  en,
  ar,
}: Project) {
  const brief = ({ title, summary, features }: Project["en"]) => ({
    title,
    summary,
    features,
  });
  return {
    category,
    slug,
    url,
    status,
    stack,
    cover,
    count: images.length,
    en: brief(en),
    ar: brief(ar),
  };
}
export type Card = ReturnType<typeof card>;
export function matches(
  p: Pick<Card, "category" | "stack" | "ar" | "en">,
  { category, q }: Filters,
) {
  if (category && category !== p.category) return false;
  const term = normalize(q);
  return (
    !term ||
    normalize(
      [
        p.stack,
        p.ar.title,
        p.en.title,
        p.ar.summary,
        p.en.summary,
        p.ar.features,
        p.en.features,
      ].join(" "),
    ).includes(term)
  );
}
