import { SitePage } from "../../../site";
import { metadataFor } from "../../../meta";
const l = "ar";
import { visible } from "../../../store";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const p = (await visible()).projects.find((a) => a.slug === slug);
  return p
    ? metadataFor(
        l,
        "/projects/" + slug,
        p[l].title,
        p[l].seo || p[l].summary,
        p.cover,
      )
    : {};
}
export default async function Page({ params }: Props) {
  return <SitePage l={l} path={"/projects/" + (await params).slug} />;
}
