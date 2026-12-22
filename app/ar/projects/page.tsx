import { SitePage } from "../../site";
import { metadataFor } from "../../meta";
const l = "ar";
export const metadata = metadataFor(l, "/projects", "الأعمال");
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  return (
    <SitePage l={l} path="/projects" initial={(await searchParams).category} />
  );
}
