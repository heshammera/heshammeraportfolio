import { SitePage } from "../site";
import { metadataFor } from "../meta";
const l = "ar";
export const metadata = metadataFor(l, "", "");
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  return <SitePage l={l} path="" initial={(await searchParams).category} />;
}
