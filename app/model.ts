import { z } from "zod";
export const sections = {
  hero: "المقدمة",
  stats: "الأرقام",
  projects: "الأعمال المختارة",
  systems: "الأنظمة ولوحات التحكم",
  about: "عنّي",
  experience: "الخبرات",
  skills: "المهارات",
  background: "المؤهلات وأعمال العملاء",
  services: "الخدمات",
  process: "طريقة العمل",
  clients: "العملاء",
  testimonials: "آراء العملاء",
  certificates: "الشهادات",
  articles: "المقالات",
  faq: "الأسئلة الشائعة",
  contact: "التواصل",
};
export type Section = keyof typeof sections;
export const keys = Object.keys(sections) as Section[];
export const accents = {
  gold: ["ذهبي", "#e2c38c"],
  mint: ["نعناعي", "#81e3bf"],
  blue: ["سماوي", "#98ceff"],
  rose: ["وردي", "#ffacbf"],
  lilac: ["بنفسجي", "#c8b4ff"],
};
export const defaults = {
  order: keys,
  hidden: [] as Section[],
  accent: "gold" as keyof typeof accents,
  weight: 700,
  size: 16,
};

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
  focus: z.string().trim().max(600).default(""),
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
    cover: asset.or(z.literal("")).default(""),
    images: z.array(asset).default([]),
    published: z.boolean(),
    featured: z.boolean(),
    stack: z.string().default(""),
    year: z.string().default(""),
    status: z.enum(["live", "design", "private", "demo"]),
    url: optional,
    github: optional,
    figma: optional,
    video: optional.or(z.string().regex(/^\/api\/video\/[a-f0-9-]{36}\.mp4$/)),
    demo: optional,
    en: translation,
    ar: translation,
  })
  .refine(
    (p) => p.status !== "live" || p.url.length > 0,
    "Live projects need a URL",
  )
  .refine((p) => !p.published || Boolean(p.cover && p.images.length), {
    path: ["cover"],
    message: "Published projects need a cover and gallery",
  });
const pair = z.tuple([text, text]);
const service = z.tuple([text, text, text]);
const row = z.tuple([text, text, text, text]);
export const copy = {
  headline: ["Freelance Senior Graphic Designer", "مصمم جرافيك أول مستقل"],
  process: [
    [
      "Discover",
      "فهم الاحتياج",
      "Agree on the audience, constraints and definition of success.",
      "نحدد الجمهور والقيود ومعيار نجاح المشروع.",
    ],
    [
      "Design",
      "التصميم",
      "Review the visual direction and prototype the main journey.",
      "نراجع الاتجاه البصري ونجرب المسار الرئيسي.",
    ],
    [
      "Deliver",
      "التسليم",
      "Test the details and hand over the agreed files or working site.",
      "نختبر التفاصيل ونسلّم الملفات أو الموقع المتفق عليه.",
    ],
  ],
  faq: [
    [
      "What should I send first?",
      "ماذا أرسل في البداية؟",
      "Share your goal, target audience, timing and any examples you like.",
      "أرسل هدف المشروع والجمهور والموعد وأمثلة قريبة من ذوقك.",
    ],
    [
      "Can you handle both design and development?",
      "هل يمكن الجمع بين التصميم والتطوير؟",
      "Yes. We can plan the identity, interface and implementation together or focus on a single stage.",
      "نعم، يمكن التخطيط للهوية والواجهات والتنفيذ معًا أو التركيز على مرحلة واحدة.",
    ],
  ],
};
export const profileSchema = z.object({
  headline: pair.optional(),
  years: z
    .string()
    .regex(/^\d{1,2}\+?$/)
    .optional(),
  process: z.array(row).min(1).optional(),
  faq: z.array(row).min(1).optional(),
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
  design: z
    .object({
      order: z
        .array(z.enum(keys))
        .transform((order) => {
          if (
            order.length !== keys.length - 1 ||
            order.includes("systems") ||
            !order.includes("projects")
          )
            return order;
          const updated = order.slice();
          updated.splice(order.indexOf("projects") + 1, 0, "systems");
          return updated;
        })
        .refine((order) => order.length === keys.length)
        .refine((a) => new Set(a).size === a.length),
      hidden: z
        .array(z.enum(keys))
        .max(keys.length - 1)
        .refine((a) => new Set(a).size === a.length),
      accent: z.enum(Object.keys(accents) as (keyof typeof accents)[]),
      weight: z.number().int().min(500).max(900),
      size: z.number().int().min(15).max(20),
    })
    .optional(),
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
