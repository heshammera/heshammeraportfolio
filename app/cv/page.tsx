import { SitePage } from "../site";
import { metadataFor } from "../meta";
const l = "en";
export const metadata = metadataFor(l, "/cv", "CV");
export default function Page() {
  return <SitePage l={l} path="/cv" />;
}
