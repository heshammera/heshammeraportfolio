import { SitePage } from "../../site";
import { metadataFor } from "../../meta";
const l = "ar";
export const metadata = metadataFor(l, "/cv", "السيرة الذاتية");
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  return <SitePage l={l} path="/cv" initial={(await searchParams).category} />;
}
