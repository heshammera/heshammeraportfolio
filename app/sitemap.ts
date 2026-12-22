import { base } from "./meta";
import { visible } from "./store";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const { projects } = await visible();
  return ["", "/ar"].flatMap((lang) =>
    [
      "/",
      "/projects",
      "/cv",
      ...projects.map((p) => "/projects/" + p.slug),
    ].map((path) => ({ url: base + lang + path })),
  );
}
