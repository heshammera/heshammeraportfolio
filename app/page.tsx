import { SitePage } from "./site";
import { metadataFor } from "./meta";
const l = "en";
import { visible } from "./store";
export async function generateMetadata() {
  const { profile } = await visible();
  return metadataFor(
    l,
    "",
    "",
    profile.seoDescription?.[0],
    profile.shareImage,
    profile.seoTitle?.[0],
  );
}
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  return <SitePage l={l} path="" initial={(await searchParams).category} />;
}
