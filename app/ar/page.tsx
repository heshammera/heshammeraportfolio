import { SitePage } from "../site";
import { metadataFor } from "../meta";
const l = "ar";
import { visible } from "../store";
export async function generateMetadata() {
  const { profile } = await visible();
  return metadataFor(
    l,
    "",
    "",
    profile.seoDescription?.[1],
    profile.shareImage,
    profile.seoTitle?.[1],
  );
}
export default function Page() {
  return <SitePage l={l} path="" />;
}
