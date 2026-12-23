import { root, tx, Lang } from "./model";
export const base = (
  process.env.SITE_URL || "https://hesham-mera-portfolio.vercel.app"
).replace(/\/+$/, "");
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
    (path === "/projects"
      ? t(
          "Browse Hesham Mera’s branding, print, dashboard and website projects. Filter the gallery by discipline or search in English and Arabic.",
          "استكشف أعمال هشام ميرة في الهوية البصرية والمطبوعات ولوحات التحكم والمواقع. ابحث بالعربية أو الإنجليزية أو اختر تخصصًا لعرض مشاريعه.",
        )
      : path === "/cv"
        ? t(
            "Review Hesham Mera’s design and front-end experience, skills and education. Download a copy of the CV or print it directly.",
            "راجع خبرات هشام ميرة في التصميم وتطوير الواجهات ومهاراته ومؤهلاته. حمّل نسخة من السيرة الذاتية أو اطبعها مباشرة.",
          )
        : "") ||
    t(
      "Explore brand identities, packaging, bilingual UI/UX and front-end work by Hesham Ashraf Mera, a freelance designer in Giza, Egypt.",
      "تصفح الهويات البصرية والتغليف وتصميم الواجهات وتطويرها بالعربية والإنجليزية من أعمال هشام أشرف ميرة، مصمم مستقل بالجيزة، مصر.",
    );
  const url = base + (root(l) + path || "/");
  const share = new URL(image, base).href;
  return {
    title,
    description: desc,
    alternates: {
      canonical: url,
      languages: {
        "x-default": base + (path || "/"),
        en: base + (path || "/"),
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
      images: [{ url: share, alt: title }],
      alternateLocale: l === "ar" ? "en_US" : "ar_EG",
    },
    twitter: {
      card: "summary_large_image" as const,
      title,
      description: desc,
      images: [{ url: share, alt: title }],
    },
    robots: {
      index: !!(
        process.env.SITE_URL || process.env.VERCEL_ENV === "production"
      ),
      follow: true,
    },
  };
}
