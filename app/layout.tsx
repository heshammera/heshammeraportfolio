import "@fontsource-variable/cairo/index.css";
import "./style.css";
import { headers } from "next/headers";
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ar = (await headers()).get("x-language") === "ar";
  return (
    <html lang={ar ? "ar" : "en"} dir={ar ? "rtl" : "ltr"}>
      <body>{children}</body>
    </html>
  );
}
