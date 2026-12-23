import { root, tx, Lang } from "./model";
export const base =
  process.env.SITE_URL || "https://hesham-mera-portfolio.vercel.app";
export function metadataFor(
  l: Lang,
  path = "",
  name = "",
  description = "",
  image = "/share.jpg",
  customTitle?: string,
) {
  const t = tx(l);
  const title =
    customTitle ||
    (name ? name + " · " : "") +
      t(
        "Hesham Ashraf Mera | Freelance Senior Graphic Designer",
        "هشام أشرف ميرة | مصمم جرافيك أول مستقل",
      );
  const desc =
    description ||
    t(
      "Explore brand identities, packaging, bilingual UI/UX and front-end work by Hesham Ashraf Mera, a freelance designer in Giza, Egypt.",
      "تصفح الهويات البصرية والتغليف وتصميم الواجهات وتطويرها بالعربية والإنجليزية من أعمال هشام أشرف ميرة، مصمم مستقل بالجيزة، مصر.",
    );
  const url = base + root(l) + path;
  return {
    title,
    description: desc,
    alternates: {
      canonical: url,
      languages: {
        "x-default": base + path,
        en: base + path,
        ar: base + "/ar" + path,
      },
    },
    openGraph: {
      title,
      description: desc,
      url,
      locale: l === "ar" ? "ar_EG" : "en_US",
      siteName: "Hesham Mera",
      type: "website",
      images: [image.startsWith("/") ? base + image : image],
    },
    twitter: { card: "summary_large_image" as const, title, description: desc },
    robots: {
      index: !!(
        process.env.SITE_URL || process.env.VERCEL_ENV === "production"
      ),
      follow: true,
    },
  };
}
