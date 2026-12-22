import Editor from "./editor";
import { local, cloud } from "../store";
export const metadata = {
  title: "Hesham Mera · Studio",
  robots: { index: false, follow: false },
};
export default function Admin() {
  return (
    <main className="wrap admin">
      <a href="/">← Hesham Mera</a>
      <h1>Studio</h1>
      {(local || cloud) &&
      (process.env.PORTFOLIO_ADMIN_PASSWORD?.length || 0) >= 24 ? (
        <Editor />
      ) : (
        <p>
          Online editing is disabled.{" "}
          <a className="detail" href="https://app.pagescms.org/">
            Open Pages CMS ↗
          </a>
        </p>
      )}
    </main>
  );
}
