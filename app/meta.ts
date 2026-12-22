import { root, tx, Lang } from "./model";
export const base =
  process.env.SITE_URL || "https://hesham-mera-portfolio.vercel.app";
export function metadataFor(
  l: Lang,
  path = "",
  name = "",
  description = "",
  image = "/share.jpg",
) {
  const t = tx(l);
  const title =
    (name ? name + " · " : "") +
    t(
      "Hesham Mera | Full-Stack Developer & Graphic Designer",
      "هشام ميرة | مطوّر ويب ومصمم جرافيك",
    );
  const desc =
    description ||
    t(
      "Explore web applications, Arabic interfaces, packaging and advertising by Hesham Mera in Giza, Egypt.",
      "تصفح تطبيقات الويب والواجهات العربية والتغليف والإعلانات من أعمال هشام ميرة في الجيزة، مصر.",
    );
  const url = base + root(l) + path;
  return {
    title,
    description: desc,
    alternates: {
      canonical: url,
      languages: { en: base + path, ar: base + "/ar" + path },
    },
    openGraph: {
      title,
      description: desc,
      url,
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
