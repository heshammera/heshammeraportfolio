import "@fontsource/manrope/latin-400.css";
import "@fontsource/manrope/latin-700.css";
import "@fontsource/prata/latin-400.css";
import "@fontsource/noto-sans-arabic/arabic-400.css";
import "@fontsource/noto-sans-arabic/arabic-700.css";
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
