import type { Search } from "../../archive";
import { SitePage } from "../../site";
import { metadataFor } from "../../meta";
const l = "ar";
export const metadata = metadataFor(l, "/projects", "الأعمال");
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  return <SitePage l={l} path="/projects" search={await searchParams} />;
}
