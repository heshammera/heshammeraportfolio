import { cardImage } from "./variants";
import { card, matches, readFilters, suffix, type Search } from "./archive";
import { Fragment, type CSSProperties } from "react";
import { accents, defaults, copy, type Section } from "./model";
import type { Site } from "./model";
import { Specialties } from "./specialties";
import "./hero.css";
import "./work.css";
import "./career.css";
import { Arrow } from "./arrow";
import { notFound } from "next/navigation";
import { visible, cloud } from "./store";
import { Lang, root, tx, categories } from "./model";
import {
  Header,
  ArchiveState,
  Grid,
  Events,
  Live,
  Gallery,
  Contact,
  Print,
} from "./interactive";
import { base } from "./meta";
const defaultCV = "/Hesham-Mera-Graphic-Designer-CV.docx";
export async function SitePage({
  l,
  path = "",
  search = {},
  draft,
}: {
  l: Lang;
  path?: string;
  search?: Search;
  draft?: Site;
}) {
  const t = tx(l),
    i = l === "ar" ? 1 : 0,
    r = root(l),
    { projects, profile: s, design } = draft ?? (await visible());
  const filters = readFilters(search, projects),
    query = suffix(filters);
  const config = design ?? defaults,
    hidden = config.hidden;
  const contactUrl = hidden.includes("contact")
    ? "mailto:" + s.email
    : (r || "/") + "#contact";
  const cvDownload = s.cvPath || defaultCV;
  const work = r + "/projects",
    cv = path === "/cv",
    list = path === "/projects";
  const index = projects.findIndex((p) => path === "/projects/" + p.slug);
  const p = projects[index];
  const publicItems = projects.filter((x) => x.published);
  const systems = publicItems.filter((x) => x.category === "systems");
  const related = p
    ? publicItems
        .filter(
          (x) =>
            x.slug !== p.slug &&
            (query ? matches(x, filters) : x.category === p.category),
        )
        .slice(0, 2)
    : [];
  const next = [...projects.slice(index + 1), ...projects.slice(0, index)].find(
    (x) =>
      x.published && !related.includes(x) && (!query || matches(x, filters)),
  );
  if (path && !cv && !list && !p) notFound();
  const contact = (
    <a className="primary" href={contactUrl}>
      {t("Discuss a project", "ناقش مشروعك معي")} <Arrow />
    </a>
  );
  const resume = (
    <a className="detail" href={r + "/cv"}>
      {t("View CV", "السيرة الذاتية")} <Arrow />
    </a>
  );
  const years = (
    <section id="experience" className={cv ? undefined : "timeline"}>
      <h2>{t("Experience", "الخبرات")}</h2>
      {s.experience.map(([date, name, en, ar]) => (
        <div className="line" key={name}>
          <small dir="ltr">
            {l === "ar" ? date.replace("Present", "الآن") : date}
          </small>
          <h3 dir="auto">
            {name === "Freelance" ? t("Freelance", "عمل حر") : name}
          </h3>
          <p>{t(en, ar)}</p>
        </div>
      ))}
    </section>
  );
  const skills = (
    <section id="skills" className={cv ? undefined : "expertise"}>
      <h2>{t("Tools & skills", "الأدوات والمهارات")}</h2>
      <div className="cols">
        {s.skills.map(([en, ar, tools, c]) => (
          <a href={work + "?category=" + c} key={en}>
            <strong>
              {t(en, ar)} <Arrow />
            </strong>
            {cv ? (
              <p dir="ltr">{tools}</p>
            ) : (
              <ul>
                {tools.split(",").map((tool, j) => (
                  <li dir="auto" key={j}>
                    {tool.trim()}
                  </li>
                ))}
              </ul>
            )}
          </a>
        ))}
      </div>
    </section>
  );
  const background = (
    <>
      {!!s.qualifications?.length && (
        <section className="credentials">
          <h2>
            {t(
              "Education, languages & availability",
              "التعليم واللغات والتفرّغ",
            )}
          </h2>
          <div className="facts">
            {s.qualifications.map(([en, ar, bodyEn, bodyAr]) => (
              <div key={en}>
                <h3>{t(en, ar)}</h3>
                <p>{t(bodyEn, bodyAr)}</p>
              </div>
            ))}
          </div>
        </section>
      )}
      {!!s.clientWork?.length && (
        <section className="credentials">
          <h2>{t("Selected client projects", "أعمال مختارة للعملاء")}</h2>
          <ul>
            {s.clientWork.map((item) => (
              <li key={item[0]}>{item[i]}</li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
  const blocks: Partial<Record<Section, React.ReactNode>> = path
    ? {}
    : {
        hero: (
          <>
            <div className="hero">
              <div className="sky" aria-hidden="true">
                <div className="stars" />
                <div className="star-grid" />
              </div>
              <div className="hero-art">
                <img
                  className="portrait"
                  width="1024"
                  height="1024"
                  src={s.portrait || "/generated/portrait-0.webp"}
                  alt={t("Hesham Mera", "هشام ميرة")}
                  fetchPriority={
                    config.order.filter((x) => !hidden.includes(x))[0] ===
                    "hero"
                      ? "high"
                      : "auto"
                  }
                  decoding="async"
                />
                <div className="location">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    aria-hidden="true"
                  >
                    <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>
                  {t("Giza, Egypt", "الجيزة، مصر")}
                </div>
              </div>
              <div className="identity">
                <h1>
                  <span>{t("Hesham", "هشام")}</span>{" "}
                  <em>
                    {t("Mera", "ميرة")}
                    <i aria-hidden="true" />
                  </em>
                </h1>
                <strong>{(s.headline ?? copy.headline)[i]}</strong>
                <Specialties l={l} />
                <p>{s.intro[i]}</p>
                <div className="actions">
                  <a
                    className="primary"
                    href={hidden.includes("projects") ? work : "#projects"}
                  >
                    {t("Explore work", "تصفح الأعمال")}{" "}
                    <Arrow direction="down" />
                  </a>
                  <a
                    className="download"
                    data-event="download"
                    download
                    href={cvDownload}
                  >
                    {t("Download CV", "تحميل السيرة")}
                    <svg
                      width="18"
                      height="18"
                      fill="none"
                      viewBox="0 0 20 20"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      aria-hidden="true"
                    >
                      <path d="M10 2v11m-4-4 4 4 4-4M3 13v4h14v-4" />
                    </svg>
                  </a>
                  <a
                    className="talk-link"
                    href={hidden.includes("contact") ? contactUrl : "#contact"}
                  >
                    {t("Let’s talk", "تواصل معي")} <Arrow />
                  </a>
                </div>
              </div>
            </div>
          </>
        ),
        stats: (
          <>
            <div className="stats">
              {[
                [s.years ?? "15", t("Years in design", "سنة في التصميم")],
                [projects.length, t("Project collections", "مجموعة أعمال")],
                [
                  projects.filter((x) => x.status === "live").length,
                  t("Live websites", "مواقع مباشرة"),
                ],
              ].map(([a, b]) => (
                <div key={b}>
                  <strong dir="ltr">{a}</strong> {b}
                </div>
              ))}
            </div>
          </>
        ),
        projects: (
          <>
            <section id="projects">
              <div className="row">
                <h2>{t("Selected work", "أعمال مختارة")}</h2>
                <a href={work}>
                  {t("All projects", "كل المشاريع")} ({projects.length}){" "}
                  <Arrow />
                </a>
              </div>
              <Grid
                projects={projects.filter((p) => p.featured).map(card)}
                l={l}
              />
              <a className="outline" href={work}>
                {t("Browse all projects", "تصفح كل المشاريع")} <Arrow />
              </a>
            </section>
          </>
        ),
        systems: systems.length > 0 && (
          <section id="systems" className="systems-section">
            <div className="row">
              <h2>{t("Systems & dashboards", "الأنظمة ولوحات التحكم")}</h2>
              <a href={work + "?category=systems"}>
                {t("Browse systems", "تصفح الأنظمة")} <Arrow />
              </a>
            </div>
            <div className="systems-list">
              {systems.slice(0, 4).map((item) => (
                <a key={item.slug} href={work + "/" + item.slug}>
                  <img
                    src={cardImage(item.cover)}
                    loading="lazy"
                    decoding="async"
                    alt=""
                  />
                  <span>
                    <small>
                      {item.status === "design"
                        ? t("Interface design", "تصميم واجهة")
                        : t("Software", "برنامج")}
                    </small>
                    <strong>{item[l].title}</strong>
                    <span>{item[l].summary}</span>
                  </span>
                  <Arrow />
                </a>
              ))}
            </div>
          </section>
        ),
        about: (
          <>
            <section id="about" className="bio">
              <div>
                <small>{t("About me", "عنّي")}</small>
                <h2>{t("From print to code", "من الطباعة إلى البرمجة")}</h2>
                <p className="lead">{s.about[i]}</p>
                <div className="actions">
                  {resume}
                  {!hidden.includes("experience") && (
                    <a className="detail" href="#experience">
                      {t("Experience", "الخبرات")} <Arrow direction="down" />
                    </a>
                  )}
                  {!hidden.includes("skills") && (
                    <a className="detail" href="#skills">
                      {t("Skills", "المهارات")} <Arrow direction="down" />
                    </a>
                  )}
                </div>
              </div>
              <div className="samples">
                {(["print", "ui", "web"] as const).map((category) => {
                  const sample = projects.find(
                    (item) => item.category === category,
                  );
                  return (
                    sample && (
                      <a key={category} href={work + "/" + sample.slug}>
                        <img
                          src={cardImage(sample.cover)}
                          loading="lazy"
                          alt=""
                        />
                        <span>
                          <small>{categories[category][i]}</small>
                          <strong>{sample[l].title}</strong>
                        </span>
                        <Arrow />
                      </a>
                    )
                  );
                })}
              </div>
            </section>
          </>
        ),
        experience: <>{years}</>,
        skills: <>{skills}</>,
        background: <>{background}</>,
        services: (
          <>
            <section id="services">
              <h2>{t("Services", "الخدمات")}</h2>
              <div className="cols">
                {s.services.map((a, j) => (
                  <a key={a[0]} href={work + "?category=" + a[2]}>
                    <small>{String(j + 1).padStart(2, "0")}</small> {a[i]}{" "}
                    <Arrow />
                  </a>
                ))}
              </div>
            </section>
          </>
        ),
        process: (
          <>
            <section>
              <h2>{t("How I work", "طريقة العمل")}</h2>
              <div className="cols">
                {(s.process ?? copy.process).map((a) => (
                  <div key={a[0]}>
                    <h3>{a[i]}</h3>
                    <p>{a[i + 2]}</p>
                  </div>
                ))}
              </div>
            </section>
          </>
        ),
        clients: (
          <>
            {!!s.clients.length && (
              <section>
                <h2>{t("Clients", "العملاء")}</h2>
                {s.clients.join(" · ")}
              </section>
            )}
          </>
        ),
        testimonials: (
          <>
            {!!s.testimonials.length && (
              <section>
                <h2>{t("Client feedback", "آراء العملاء")}</h2>
                {s.testimonials.map((a) => (
                  <blockquote key={a[2]}>
                    {a[i]} — {a[2]}
                  </blockquote>
                ))}
              </section>
            )}
          </>
        ),
        certificates: (
          <>
            {!!s.certificates.length && (
              <section>
                <h2>{t("Certificates", "الشهادات")}</h2>
                {s.certificates.map(([name, url]) => (
                  <a href={url} key={url}>
                    {name} <Arrow />{" "}
                  </a>
                ))}
              </section>
            )}
          </>
        ),
        articles: (
          <>
            {!!s.articles.length && (
              <section>
                <h2>{t("Notes", "مقالات")}</h2>
                {s.articles.map((a) => (
                  <details key={a[0]}>
                    <summary>{a[i]}</summary>
                    <p>{a[i + 2]}</p>
                  </details>
                ))}
              </section>
            )}
          </>
        ),
        faq: (
          <>
            <section>
              <h2>{t("Common questions", "أسئلة شائعة")}</h2>
              {(s.faq ?? copy.faq).map((a) => (
                <details key={a[0]}>
                  <summary>{a[i]}</summary>
                  <p>{a[i + 2]}</p>
                </details>
              ))}
            </section>
          </>
        ),
        contact: (
          <>
            <section id="contact" className="split">
              <div>
                <h2>{t("Let’s talk", "تواصل معي")}</h2>
                <a href={"mailto:" + s.email}>{s.email}</a>
                {[s.phone, s.second].map((n) => (
                  <p key={n}>
                    <a dir="ltr" href={"tel:+" + n}>
                      +{n}
                    </a>{" "}
                    ·{" "}
                    <a data-event="whatsapp" href={"https://wa.me/" + n}>
                      WhatsApp <Arrow />
                    </a>
                  </p>
                ))}
                <div className="actions">
                  {s.socials.map(([name, url]) => (
                    <a key={name} href={url}>
                      {name} <Arrow />
                    </a>
                  ))}
                </div>
              </div>
              <Contact
                cloud={cloud && !draft}
                l={l}
                s={{ phone: s.phone, services: s.services }}
              />
            </section>
          </>
        ),
      };
  return (
    <div
      className={"portfolio" + (design ? " customized" : "")}
      style={
        design
          ? ({
              "--gold": accents[config.accent][1],
              "--weight": config.weight,
              fontSize: config.size,
            } as CSSProperties)
          : undefined
      }
    >
      <ArchiveState initial={filters}>
        <Header lang={l} path={path} hidden={hidden} contactUrl={contactUrl} />
        {!draft && <Events page={p?.slug || path.slice(1) || "home"} />}
        {p && !draft && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@graph": [
                  {
                    "@type": "CreativeWork",
                    name: p[l].title,
                    description: p[l].summary,
                    inLanguage: l,
                    url: base + r + path,
                    image: new URL(p.cover, base).href,
                    genre: categories[p.category][i],
                  },
                  {
                    "@type": "BreadcrumbList",
                    itemListElement: [
                      {
                        "@type": "ListItem",
                        position: 1,
                        name: t("Home", "الرئيسية"),
                        item: base + (r || "/"),
                      },
                      {
                        "@type": "ListItem",
                        position: 2,
                        name: t("Projects", "الأعمال"),
                        item: base + work,
                      },
                      {
                        "@type": "ListItem",
                        position: 3,
                        name: p[l].title,
                        item: base + r + path,
                      },
                    ],
                  },
                ],
              }).replace(/</g, "\\u003c"),
            }}
          />
        )}
        <main id="main" className={"wrap " + (cv ? "cv" : "")}>
          {!path && (
            <>
              {hidden.includes("hero") && (
                <h1>{t("Hesham Mera", "هشام ميرة")}</h1>
              )}
              <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                  __html: JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "Person",
                    name: "Hesham Ashraf Mera",
                    image: new URL(
                      s.portrait || "/generated/portrait-0.webp",
                      base,
                    ).href,
                    alternateName: "Hesham Mera",
                    url: base,
                    sameAs: s.socials.map((a) => a[1]),
                    jobTitle: (s.headline ?? copy.headline)[i],
                  }).replace(/</g, "\\u003c"),
                }}
              />
              {config.order
                .filter((k) => !hidden.includes(k))
                .map((k) => (
                  <Fragment key={k}>{blocks[k]}</Fragment>
                ))}
            </>
          )}
          {list && (
            <section className="archive">
              <h1>{t("Project archive", "معرض الأعمال")}</h1>
              <Grid projects={projects.map(card)} l={l} filter />
            </section>
          )}
          {cv && (
            <>
              <section>
                <div className="row">
                  <h1>{t("Hesham Ashraf Mera", "هشام أشرف ميرة")}</h1>
                  <div className="actions print-controls">
                    <a
                      className="detail"
                      download
                      href={cvDownload}
                      data-event="download"
                    >
                      {cvDownload.endsWith(".pdf")
                        ? t("Download CV · PDF", "تحميل السيرة · PDF")
                        : t("Download CV · Word", "تحميل السيرة · Word")}{" "}
                      <Arrow direction="down" />
                    </a>
                    <Print l={l} />
                  </div>
                </div>
                <strong>
                  {t(
                    "Freelance Senior Graphic Designer · Brand Identity · Packaging · UI/UX",
                    "مصمم جرافيك أول مستقل · الهوية البصرية · التغليف · تصميم واجهات وتجربة المستخدم",
                  )}
                </strong>
                <p>
                  {s.email} · <bdi>+{s.phone}</bdi> (WhatsApp) ·{" "}
                  <bdi>+{s.second}</bdi> · {t("Giza, Egypt", "الجيزة، مصر")}
                </p>
                <p>{s.about[i]}</p>
                <div className="actions">
                  {s.socials
                    .filter(([label]) =>
                      ["LinkedIn", "Behance", "GitHub"].includes(label),
                    )
                    .map(([label, href]) => (
                      <a key={label} href={href}>
                        {label} <Arrow />
                      </a>
                    ))}
                </div>
              </section>
              {years}
              <div className="cv-more">
                {skills}
                {background}
              </div>
              <section>
                <h2>{t("Selected work", "أعمال مختارة")}</h2>
                {projects
                  .filter((a) => a.featured)
                  .map((a) => (
                    <a key={a.slug} href={work + "/" + a.slug}>
                      {a[l].title} <Arrow />　
                    </a>
                  ))}
              </section>
            </>
          )}
          {p && (
            <>
              <section className="case">
                <a href={work + query}>
                  <Arrow direction="back" />{" "}
                  {query
                    ? t("Back to results", "العودة للنتائج")
                    : t("All projects", "كل المشاريع")}
                </a>
                <h1>{p[l].title}</h1>
                <div className="eyebrow">
                  {[
                    categories[p.category][i],
                    p.year,
                    p.status === "design"
                      ? t("Design study", "دراسة تصميم")
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" / ")}
                </div>
                <p className="lead">{p[l].summary}</p>
                {(p[l].role || p.stack) && (
                  <dl className="credits">
                    {[
                      [t("My role", "دوري"), p[l].role],
                      [t("Tools & technology", "الأدوات والتقنيات"), p.stack],
                    ].map(
                      ([key, val]) =>
                        val && (
                          <div key={key}>
                            <dt>{key}</dt>
                            <dd>{val}</dd>
                          </div>
                        ),
                    )}
                  </dl>
                )}
                <div className="actions">
                  <Live p={p} l={l} />
                  {[
                    ["GitHub", p.github],
                    ["Figma", p.figma],
                    [t("Video", "فيديو"), p.video],
                    [t("Try demo", "نسخة تجريبية"), p.demo],
                  ].map(
                    ([name, url]) =>
                      url && (
                        <a
                          href={url}
                          key={name}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {name} <Arrow />
                        </a>
                      ),
                  )}
                </div>
                {p.video.startsWith("/api/video/") && (
                  <video
                    controls
                    preload="metadata"
                    src={p.video}
                    style={{ width: "100%", maxHeight: "70vh" }}
                  />
                )}
                {p.images.length ? (
                  <Gallery p={p} l={l} />
                ) : (
                  <p>
                    {t(
                      "Private draft awaiting approved images",
                      "مسودة خاصة في انتظار صور معتمدة للنشر",
                    )}
                  </p>
                )}
                {p[l].focus && (
                  <aside className="case-note">
                    <strong>
                      {t("What to look for", "تفصيلة في التصميم")}
                    </strong>
                    <p>{p[l].focus}</p>
                  </aside>
                )}
              </section>
              <div className="story">
                {[
                  [t("Challenge", "التحدي"), p[l].challenge],
                  [t("Approach", "الحل"), p[l].solution],
                  [t("Highlights", "أبرز التفاصيل"), p[l].features, "list"],
                  [t("Impact", "النتائج"), p[l].results],
                ]
                  .filter(([, value]) => value)
                  .map(([name, value, kind], k) => (
                    <section key={name}>
                      <h2>
                        <span>{String(k + 1).padStart(2, "0")}</span>
                        {name}
                      </h2>
                      {kind === "list" ? (
                        <ul className="tags">
                          {value.split("·").map((part, j) => (
                            <li key={j}>{part.trim()}</li>
                          ))}
                        </ul>
                      ) : (
                        <p>{value}</p>
                      )}
                    </section>
                  ))}
              </div>
              {!!related.length && (
                <section className="related">
                  <h2>
                    {query
                      ? t("More results", "نتائج أخرى")
                      : t("Related work", "أعمال مشابهة")}
                  </h2>
                  <div className="related-links">
                    {related.map((item) => (
                      <a key={item.slug} href={work + "/" + item.slug + query}>
                        <img
                          src={cardImage(item.cover)}
                          alt=""
                          loading="lazy"
                        />
                        <span>{item[l].title}</span>
                        <Arrow />
                      </a>
                    ))}
                  </div>
                </section>
              )}
              <section className="row">
                {contact}
                {next && (
                  <a href={work + "/" + next.slug + query}>
                    {t("Next", "التالي")} · {next[l].title} <Arrow />
                  </a>
                )}
              </section>
            </>
          )}
        </main>
      </ArchiveState>
      <footer className="wrap row">
        © {new Date().getFullYear()} Hesham Mera{" "}
        <a href="#main">
          {t("Back to top", "للأعلى")} <Arrow direction="up" />
        </a>
      </footer>
      {!cv && !hidden.includes("contact") && (
        <a
          className="wa"
          aria-label="WhatsApp"
          href={"https://wa.me/" + s.phone}
          data-event="whatsapp"
        >
          <svg
            viewBox="0 0 24 24"
            width="25"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <path d="M4 17a10 10 0 1 1 4 4l-6 1z" />
            <path d="M8 7q1 8 9 10l1-3-3-1-1 1q-3-1-4-4l1-1-1-3z" />
          </svg>
        </a>
      )}
    </div>
  );
}
