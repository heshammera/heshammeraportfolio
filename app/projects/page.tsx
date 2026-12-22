import { SitePage } from "../site";
import { metadataFor } from "../meta";
const l = "en";
export const metadata = metadataFor(l, "/projects", "Projects");
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  return (
    <SitePage l={l} path="/projects" initial={(await searchParams).category} />
  );
}
