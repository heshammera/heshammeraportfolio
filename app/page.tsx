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
export default function Page() {
  return <SitePage l={l} path="" />;
}
