import "../hero.css";
import "../career.css";
import "../work.css";
import "./studio.css";
import Editor from "./editor";
import { local, cloud } from "../store";
export const metadata = {
  title: "Hesham Mera · Studio",
  robots: { index: false, follow: false },
};
export default function Admin() {
  return (
    <main className="wrap admin" lang="ar" dir="rtl">
      <a href="/">← Hesham Mera</a>
      <h1>إدارة الموقع</h1>
      {(local || cloud) &&
      (process.env.PORTFOLIO_ADMIN_PASSWORD?.length || 0) >= 24 ? (
        <Editor />
      ) : (
        <p>
          التحرير المباشر غير مفعّل.{" "}
          <a className="detail" href="https://app.pagescms.org/">
            فتح Pages CMS ↗
          </a>
        </p>
      )}
    </main>
  );
}
