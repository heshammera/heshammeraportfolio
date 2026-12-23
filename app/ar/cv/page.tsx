import { SitePage } from "../../site";
import { metadataFor } from "../../meta";
const l = "ar";
export const metadata = metadataFor(l, "/cv", "السيرة الذاتية");
export default function Page() {
  return <SitePage l={l} path="/cv" />;
}
