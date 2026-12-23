"use server";
import { access } from "../access";
import { SitePage } from "../site";
import { siteSchema } from "../model";
export async function preview(
  token: string,
  data: unknown,
  lang: string,
  path: string,
) {
  if (typeof token !== "string" || !(await access("Bearer " + token)))
    return null;
  const draft = siteSchema.parse(data);
  if (
    !["", "/projects", "/cv"].includes(path) &&
    !draft.projects.some((p) => path === "/projects/" + p.slug)
  )
    return null;
  if (!path.startsWith("/projects/"))
    draft.projects = draft.projects.filter((p) => p.published);
  return <SitePage draft={draft} l={lang === "ar" ? "ar" : "en"} path={path} />;
}
