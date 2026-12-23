import type { Search } from "../archive";
import { SitePage } from "../site";
import { metadataFor } from "../meta";
const l = "en";
export const metadata = metadataFor(l, "/projects", "Projects");
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  return <SitePage l={l} path="/projects" search={await searchParams} />;
}
