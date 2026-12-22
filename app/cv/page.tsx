import { SitePage } from "../site";
import { metadataFor } from "../meta";
const l = "en";
export const metadata = metadataFor(l, "/cv", "CV");
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  return <SitePage l={l} path="/cv" initial={(await searchParams).category} />;
}
