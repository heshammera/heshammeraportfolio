"use client";
import { Arrow } from "./arrow";
import { cardImage, previewImage } from "./variants";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { categories, Lang, Project, root, Site, tx } from "./model";
import { suffix, matches, type Filters, type Card } from "./archive";
const Archive = createContext<{
  filters: Filters;
  change: (value: Filters) => void;
}>({ filters: { category: "", q: "" }, change: () => {} });
export function ArchiveState({
  initial,
  children,
}: {
  initial: Filters;
  children: ReactNode;
}) {
  const [filters, set] = useState(initial);
  function change(value: Filters) {
    set(value);
    history.replaceState(null, "", location.pathname + suffix(value));
  }
  return (
    <Archive.Provider value={{ filters, change }}>{children}</Archive.Provider>
  );
}
export function Events({ page }: { page: string }) {
  useEffect(() => {
    const hit = (event: string, path: string) => {
      if (navigator.doNotTrack !== "1")
        navigator.sendBeacon("/api/stats", JSON.stringify({ event, path }));
    };
    hit("visit", page);
    function click(e: MouseEvent) {
      const a = (e.target as HTMLElement).closest<HTMLElement>("[data-event]");
      if (a) hit(a.dataset.event!, a.dataset.project || page);
    }
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, [page]);
  return null;
}
export function Header({
  lang,
  path,
  hidden,
  contactUrl,
}: {
  lang: Lang;
  path: string;
  hidden: string[];
  contactUrl: string;
}) {
  const t = tx(lang),
    home = root(lang) || "/";
  const [open, toggle] = useState(false);
  const { filters } = useContext(Archive),
    query = suffix(filters);
  const menuButton = useRef<HTMLButtonElement>(null),
    nav = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    function outside(e: Event) {
      if (!nav.current?.contains(e.target as Node)) toggle(false);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          toggle(false);
          menuButton.current?.focus();
        }
      }}
    >
      <a className="skip" href="#main">
        {t("Skip to content", "انتقل للمحتوى")}
      </a>
      <nav className="wrap" ref={nav}>
        <a className="logo" href={home} aria-label="Hesham Mera">
          <img src="/icon.svg" width="44" height="44" alt="" />
          Hesham Mera
        </a>
        <button
          ref={menuButton}
          aria-expanded={open}
          aria-controls="navigation"
          className="hamburger"
          onClick={() => toggle(!open)}
          aria-label={t("Menu", "القائمة")}
        >
          {open ? "×" : "☰"}
        </button>
        <div
          className={"menu " + (open ? "open" : "")}
          id="navigation"
          onClick={() => toggle(false)}
        >
          <a
            href={root(lang) + "/projects" + query}
            aria-current={path === "/projects" ? "page" : undefined}
          >
            {t("Work", "الأعمال")}
          </a>
          {!hidden.includes("about") && (
            <a href={home + "#about"}>{t("About", "عنّي")}</a>
          )}
          {!hidden.includes("services") && (
            <a href={home + "#services"}>{t("Services", "الخدمات")}</a>
          )}
          {!hidden.includes("experience") && (
            <a href={home + "#experience"}>{t("Experience", "الخبرات")}</a>
          )}
        </div>
        <a
          href={((lang === "en" ? "/ar" : "") + path || "/") + query}
          className="language"
        >
          {t("عربي", "EN")}
        </a>
        <a href={contactUrl} className="talk" onClick={() => toggle(false)}>
          {t("Let’s talk", "تواصل معي")} <Arrow />
        </a>
      </nav>
    </header>
  );
}
export function Live({
  p,
  l,
}: {
  p: Pick<Project, "slug" | "url" | "status">;
  l: Lang;
}) {
  return p.url && p.status === "live" ? (
    <a
      data-event="live"
      data-project={p.slug}
      className="live"
      href={p.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      {tx(l)("Visit site", "تصفح الموقع")} <Arrow />
    </a>
  ) : null;
}
export function Grid({
  projects,
  l,
  filter = false,
}: {
  projects: Card[];
  l: Lang;
  filter?: boolean;
}) {
  const t = tx(l),
    cats = [...new Set(projects.map((p) => p.category))];
  const { filters, change } = useContext(Archive);
  const { category: cat, q } = filters;
  const query = filter ? suffix(filters) : "";
  const shown = filter ? projects.filter((p) => matches(p, filters)) : projects;
  return (
    <>
      {filter && (
        <div className="archive-controls">
          <div className="filters">
            <label className="search-field">
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <circle cx="10" cy="10" r="7" />
                <path d="m15 15 6 6" />
              </svg>
              <input
                type="search"
                value={q}
                maxLength={100}
                placeholder={t("Search projects", "بحث في المشاريع")}
                aria-label={t("Search projects", "بحث في المشاريع")}
                onChange={(e) => change({ ...filters, q: e.target.value })}
              />
            </label>
            <div
              className="categories"
              role="group"
              aria-label={t("Filter by category", "تصفية حسب التصنيف")}
            >
              {["", ...cats].map((c) => (
                <button
                  key={c}
                  aria-pressed={cat === c}
                  onClick={() => change({ ...filters, category: c })}
                >
                  {c
                    ? categories[c as Project["category"]][l === "ar" ? 1 : 0]
                    : t("All", "الكل")}
                </button>
              ))}
            </div>
          </div>
          <div className="result-summary">
            <span role="status">
              {t("Showing", "عرض")} <strong>{shown.length}</strong>{" "}
              {t("of", "من")} {projects.length}
            </span>
            {query && (
              <button onClick={() => change({ category: "", q: "" })}>
                {t("Clear filters", "مسح الفلاتر")}{" "}
                <span aria-hidden="true">×</span>
              </button>
            )}
          </div>
        </div>
      )}
      <div className="grid">
        {shown.map((p, i) => {
          const url = root(l) + "/projects/" + p.slug + query;
          return (
            <article key={p.slug}>
              <a
                href={url}
                className="cover"
                data-format={p.slug === "gedo-nahnooh" ? "poster" : undefined}
                aria-label={p[l].title}
              >
                {p.count > 1 && (
                  <span className="media-count">
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 20 20"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      fill="none"
                      aria-hidden="true"
                    >
                      <rect x="5" y="3" width="12" height="12" rx="2" />
                      <path d="M2 6v10q0 2 2 2h10M6 12l4-4 3 3 2-2 2 2" />
                    </svg>
                    {l === "ar" && p.count === 2
                      ? "صورتان"
                      : p.count +
                        " " +
                        t("images", p.count > 10 ? "صورة" : "صور")}
                  </span>
                )}
                {p.slug === "gedo-nahnooh" && (
                  <img
                    alt=""
                    aria-hidden="true"
                    className="backdrop"
                    loading="lazy"
                    src={cardImage(p.cover)}
                  />
                )}
                <img
                  loading={filter && i < 2 ? "eager" : "lazy"}
                  decoding="async"
                  src={cardImage(p.cover)}
                  alt={p[l].title}
                />
              </a>
              <div className="card-meta">
                <span>{categories[p.category][l === "ar" ? 1 : 0]}</span>
                {p.stack && <bdi>{p.stack}</bdi>}
              </div>
              <h3>
                <a href={url}>{p[l].title}</a>
              </h3>
              <p>{p[l].summary}</p>
              {p[l].features && (
                <ul className="tags">
                  {p[l].features
                    .split("·")
                    .slice(0, 3)
                    .map((v, i) => (
                      <li key={i}>{v.trim()}</li>
                    ))}
                </ul>
              )}
              <div className="card-actions">
                <a
                  href={url}
                  className="detail"
                  aria-label={
                    t("View case study", "تفاصيل المشروع") + " · " + p[l].title
                  }
                >
                  {t("View case study", "تفاصيل المشروع")}{" "}
                  <span>
                    <Arrow />
                  </span>
                </a>
                <Live p={p} l={l} />
              </div>
            </article>
          );
        })}
      </div>
      {!shown.length && (
        <p role="status">
          {t(
            "No matches. Try another title or clear the filters.",
            "لا توجد نتائج. جرّب اسمًا آخر أو أزل الفلاتر.",
          )}
        </p>
      )}
    </>
  );
}
// Only public, reviewed destinations. Never embed login or admin pages.
const previewSites = new Set([
  "https://semsema-store-sable.vercel.app",
  "https://huda-quran-academy.vercel.app",
  "https://abu-salah.vercel.app",
  "https://pos.orderlyshops.com",
]);
export function Gallery({ p, l }: { p: Project; l: Lang }) {
  const dialog = useRef<HTMLDialogElement>(null),
    t = tx(l);
  const [index, set] = useState(0),
    n = p.images.length;
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const [enlarged, zoom] = useState(false);
  function enlarge() {
    zoom(true);
    dialog.current?.showModal();
  }
  const [interactive, setInteractive] = useState(false);
  const web = p.status === "live" && p.category === "web";
  const canPreview = web && previewSites.has(p.url);
  const device = web && index < 2 ? (index ? "phone" : "browser") : undefined;
  const next = (step: number) => {
    set((i) => (i + step + n) % n);
    dialog.current?.scrollTo(0, 0);
  };
  const alt = p[l].title + " · " + (index + 1) + " / " + n;
  return (
    <div className="gallery">
      <div className="filters">
        {n > 1 &&
          web &&
          p.images.map((src, i) => (
            <button key={src} aria-pressed={index === i} onClick={() => set(i)}>
              {i === 0
                ? t("Desktop", "الكمبيوتر")
                : i === 1
                  ? t("Mobile", "الموبايل")
                  : String(i + 1)}
            </button>
          ))}
        {canPreview && (
          <button
            aria-pressed={interactive}
            onClick={() => setInteractive(!interactive)}
          >
            {interactive
              ? t("Show screenshots", "عرض الصور")
              : t("Live preview", "معاينة حية")}
          </button>
        )}
        {!interactive && (
          <button onClick={enlarge}>
            {t("Enlarge", "تكبير")} <Arrow />
          </button>
        )}
      </div>
      {interactive && canPreview && (
        <p role="status">
          {t(
            "This is the live website. If it doesn't load, ",
            "دي نسخة الموقع الفعلية. لو المعاينة ما ظهرتش، ",
          )}
          <a href={p.url} target="_blank" rel="noopener noreferrer">
            {t("open in a new tab", "افتح الموقع في تبويب جديد")} <Arrow />
          </a>
        </p>
      )}
      {interactive && device === "browser" && (
        <p className="pan-note">
          {t(
            "Scroll sideways inside the preview to explore the desktop layout.",
            "مرّر أفقيًا داخل المعاينة لاستكشاف عرض الكمبيوتر.",
          )}
        </p>
      )}
      <div className="stage" data-device={device}>
        <div className="device-shell">
          {device && (
            <div className="device-bar" dir="ltr" aria-hidden="true">
              {device === "browser" && p.url.replace(/^https?:\/\//, "")}
            </div>
          )}
          {interactive && canPreview ? (
            <iframe
              title={p[l].title}
              sandbox="allow-scripts allow-same-origin"
              referrerPolicy="no-referrer"
              src={p.url}
            />
          ) : (
            <button className="frame" onClick={enlarge}>
              <img
                key={p.images[index]}
                {...previewImage(p.images[index])}
                decoding="async"
                alt={alt}
              />
            </button>
          )}
        </div>
      </div>
      {!web && n > 1 && (
        <div className="thumbs">
          {p.images.map((src, i) => (
            <button
              key={i}
              aria-label={t("Image ", "صورة ") + (i + 1)}
              aria-pressed={index === i}
              onClick={() => set(i)}
            >
              <img
                loading="lazy"
                decoding="async"
                src={
                  /^\/generated\/[\w-]+-\d+\.webp$/.test(src) &&
                  !src.startsWith("/generated/portrait-")
                    ? src.replace(".webp", "-thumb.webp")
                    : src
                }
                onError={(e) => {
                  if (e.currentTarget.getAttribute("src") !== src)
                    e.currentTarget.src = src;
                }}
                alt=""
              />
            </button>
          ))}
        </div>
      )}
      <dialog
        ref={dialog}
        onClose={() => zoom(false)}
        onTouchStart={(e) => {
          const point = e.touches[0];
          swipe.current =
            n > 1 &&
            e.touches.length === 1 &&
            e.target instanceof HTMLImageElement
              ? { x: point.clientX, y: point.clientY }
              : null;
        }}
        onTouchCancel={() => {
          swipe.current = null;
        }}
        onTouchEnd={(e) => {
          const start = swipe.current;
          swipe.current = null;
          if (
            !start ||
            e.touches.length ||
            (window.visualViewport?.scale ?? 1) > 1
          )
            return;
          const dx = e.changedTouches[0].clientX - start.x,
            dy = e.changedTouches[0].clientY - start.y;
          if (Math.abs(dx) > 55 && Math.abs(dx) > 2 * Math.abs(dy))
            next((dx < 0 ? 1 : -1) * (l === "ar" ? -1 : 1));
        }}
        aria-label={alt}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") next(-1);
          if (e.key === "ArrowRight") next(1);
        }}
      >
        <div className="row">
          <button onClick={() => dialog.current?.close()}>
            {t("Close", "إغلاق")} ×
          </button>
          {n > 1 && (
            <>
              <button onClick={() => next(-1)}>
                {t("Previous", "السابق")}
              </button>
              <span dir="ltr" aria-live="polite">
                {index + 1} / {n}
              </span>
              <button onClick={() => next(1)}>{t("Next", "التالي")}</button>
            </>
          )}
        </div>
        {enlarged && (
          <img key={p.images[index]} src={p.images[index]} alt={alt} />
        )}
      </dialog>
    </div>
  );
}
export function Contact({
  l,
  s,
  cloud,
}: {
  cloud: boolean;
  l: Lang;
  s: Pick<Site["profile"], "phone" | "services">;
}) {
  const t = tx(l),
    i = l === "ar" ? 1 : 0;
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  return (
    <form
      method="post"
      onInput={() => setMessage("")}
      aria-busy={sending}
      onSubmit={async (e) => {
        e.preventDefault();
        if (sending) return;
        const form = e.currentTarget;
        const data = new FormData(form);
        if (
          (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ===
          "inbox"
        ) {
          if (!data.get("email"))
            return setMessage(
              t("Enter an email for a reply.", "أدخل بريدك لتلقي الرد."),
            );
          setSending(true);
          setMessage(t("Sending…", "جاري الإرسال…"));
          const res = await fetch("/api/brief", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(data)),
          }).catch(() => null);
          const receipt = res?.ok ? await res.json().catch(() => null) : null;
          setSending(false);
          if (receipt?.reference) {
            form.reset();
            setMessage(
              t("Request received. Reference ", "استلمت طلبك برقم ") +
                receipt.reference,
            );
          } else
            setMessage(
              res?.status === 429
                ? t(
                    "The inbox is busy. Try later or use WhatsApp.",
                    "صندوق الطلبات مشغول. حاول لاحقًا أو استخدم واتساب.",
                  )
                : res?.status === 400
                  ? t(
                      "Check your details and email.",
                      "راجع بياناتك والبريد الإلكتروني.",
                    )
                  : t(
                      "Could not confirm delivery. Keep your text and try again.",
                      "تعذر تأكيد الاستلام. احتفظ بالنص وحاول مرة أخرى.",
                    ),
            );
          return;
        }
        const msg = Array.from(data.entries())
          .filter((a) => a[1])
          .map((a) => a.join(" — "))
          .join("\n");
        if (navigator.doNotTrack !== "1")
          navigator.sendBeacon?.(
            "/api/stats",
            JSON.stringify({ event: "whatsapp", path: "home" }),
          );
        window.open(
          "https://wa.me/" + s.phone + "?text=" + encodeURIComponent(msg),
          "_blank",
          "noopener,noreferrer",
        );
      }}
    >
      <fieldset disabled={sending} className="brief-fields">
        {[
          [t("Name", "الاسم"), "text"],
          [t("Email", "البريد الإلكتروني"), "email"],
          [t("Phone", "الهاتف"), "tel"],
          [t("Budget", "الميزانية"), "text"],
        ].map(([k, v], j) => (
          <label key={k}>
            {k}
            <input
              name={["name", "email", "phone", "budget"][j]}
              type={v}
              required={j === 0}
              maxLength={100}
            />
          </label>
        ))}
        <label className="wide">
          {t("Service", "الخدمة")}
          <select name="service">
            {s.services.map((a) => (
              <option key={a[0]}>{a[i]}</option>
            ))}
          </select>
        </label>
        <label className="wide">
          {t("Project brief", "وصف المشروع")}
          <textarea name="brief" maxLength={900} required rows={3} />
        </label>
        <button className="primary wide">
          {t("Review in WhatsApp", "مراجعة الرسالة في واتساب")} <Arrow />
        </button>
        {cloud && (
          <>
            <button className="wide" value="inbox">
              {t("Send to portfolio inbox", "إرسال إلى بريد الموقع")}
            </button>
            <small className="wide">
              {t(
                "Email is required for the inbox. Your details are saved for a reply.",
                "البريد الإلكتروني مطلوب للإرسال للموقع. تُحفظ بياناتك للرد على طلبك.",
              )}
            </small>
          </>
        )}
      </fieldset>
      {cloud && (
        <output aria-live="polite" className="wide">
          {message}
        </output>
      )}
    </form>
  );
}
export function Print({ l }: { l: Lang }) {
  return (
    <button
      className="primary"
      data-event="print"
      onClick={() => window.print()}
    >
      {tx(l)("Print / Save PDF", "طباعة أو حفظ PDF")}
    </button>
  );
}
