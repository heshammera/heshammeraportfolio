import { z } from "zod";
export const categories = {
  web: ["Web", "الويب"],
  ui: ["UI/UX", "واجهات"],
  graphic: ["Graphic design", "جرافيك"],
  systems: ["Systems", "أنظمة"],
  print: ["Print", "طباعة"],
  "3d": ["3D", "مجسمات"],
  branding: ["Branding", "هويات"],
  packaging: ["Packaging", "تغليف"],
};
export const link = z.url({ protocol: /^https$/ });
const asset = z.union([
  link,
  z
    .string()
    .regex(/^\/(work|generated|api\/media)\/[\w.-]+\.(webp|png|jpg|jpeg)$/),
]);
const text = z.string().trim().min(1);
const translation = z.object({
  title: text,
  summary: text,
  challenge: text,
  solution: text,
  features: text,
  role: z.string().default(""),
  results: z.string().default(""),
  seo: z.string().default(""),
});
const optional = link.or(z.literal("")).default("");
export const schema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    category: z.enum(
      Object.keys(categories) as [
        keyof typeof categories,
        ...(keyof typeof categories)[],
      ],
    ),
    cover: asset,
    images: z.array(asset).min(1),
    published: z.boolean(),
    featured: z.boolean(),
    stack: z.string().default(""),
    year: z.string().default(""),
    status: z.enum(["live", "design", "private", "demo"]),
    url: optional,
    github: optional,
    figma: optional,
    video: optional,
    demo: optional,
    en: translation,
    ar: translation,
  })
  .refine(
    (p) => p.status !== "live" || p.url.length > 0,
    "Live projects need a URL",
  );
const pair = z.tuple([text, text]);
const service = z.tuple([text, text, text]);
const row = z.tuple([text, text, text, text]);
export const profileSchema = z.object({
  email: z.email(),
  phone: z.string().regex(/^\d{8,15}$/),
  second: z.string().regex(/^\d{8,15}$/),
  portrait: asset.optional(),
  shareImage: asset.optional(),
  cvPath: z
    .string()
    .regex(/^\/api\/resume\/[a-f0-9-]{36}\.(pdf|docx)$/)
    .optional(),
  seoTitle: pair.optional(),
  seoDescription: pair.optional(),
  intro: pair,
  about: pair,
  experience: z.array(row),
  skills: z.array(row),
  qualifications: z.array(row).optional(),
  clientWork: z.array(pair).optional(),
  services: z.array(service).min(1),
  socials: z.array(z.tuple([text, link])),
  testimonials: z.array(service),
  certificates: z.array(z.tuple([text, link])),
  clients: z.array(text),
  articles: z.array(row),
});
export const siteSchema = z.object({
  profile: profileSchema,
  projects: z
    .array(schema)
    .refine(
      (a) => a.length === new Set(a.map((x) => x.slug)).size,
      "Duplicate slug",
    ),
});
export type Site = z.infer<typeof siteSchema>;
export type Project = Site["projects"][number];
export type Lang = "en" | "ar";
export const root = (l: Lang) => (l === "ar" ? "/ar" : "");
export const tx = (l: Lang) => (en: string, ar: string) =>
  l === "ar" ? ar : en;
