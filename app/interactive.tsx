"use client";
import { Arrow } from "./arrow";
import { useEffect, useRef, useState } from "react";
import { categories, Lang, Project, root, Site, tx } from "./model";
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
export function Header({ lang, path }: { lang: Lang; path: string }) {
  const t = tx(lang),
    home = root(lang) + "/";
  const [open, toggle] = useState(false);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") toggle(false);
      }}
    >
      <a className="skip" href="#main">
        {t("Skip to content", "انتقل للمحتوى")}
      </a>
      <nav className="wrap">
        <a className="logo" href={home} aria-label="Hesham Mera">
          <img src="/icon.svg" width="44" height="44" alt="" />
          Hesham Mera
        </a>
        <div
          className={"menu " + (open ? "open" : "")}
          id="navigation"
          onClick={() => toggle(false)}
        >
          <a href={home + "projects"}>{t("Work", "الأعمال")}</a>
          <a href={home + "#about"}>{t("About", "عنّي")}</a>
          <a href={home + "#services"}>{t("Services", "الخدمات")}</a>
          <a href={home + "#experience"}>{t("Experience", "الخبرات")}</a>
        </div>
        <a
          href={(lang === "en" ? "/ar" : "") + (path || "/")}
          className="language"
        >
          {t("عربي", "EN")}
        </a>
        <a
          href={home + "#contact"}
          className="talk"
          onClick={() => toggle(false)}
        >
          {t("Let’s talk", "تواصل معي")} <Arrow />
        </a>
        <button
          aria-expanded={open}
          aria-controls="navigation"
          className="hamburger"
          onClick={() => toggle(!open)}
          aria-label={t("Menu", "القائمة")}
        >
          {open ? "×" : "☰"}
        </button>
      </nav>
    </header>
  );
}
export function Live({ p, l }: { p: Project; l: Lang }) {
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
  initial = "",
}: {
  projects: Project[];
  l: Lang;
  filter?: boolean;
  initial?: string;
}) {
  const t = tx(l),
    cats = [...new Set(projects.map((p) => p.category))];
  const [cat, set] = useState<string>(
    cats.some((k) => k === initial) ? initial : "",
  );
  const [q, search] = useState("");
  const shown = projects.filter(
    (p) =>
      (!cat || cat === p.category) &&
      [p[l].title, p[l].summary, p.stack, p[l].features, p.en.title, p.ar.title]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase().trim()),
  );
  return (
    <>
      {filter && (
        <div className="filters">
          {["", ...cats].map((c) => (
            <button
              key={c}
              aria-pressed={cat === c}
              onClick={() => {
                set(c);
                history.replaceState(
                  null,
                  "",
                  location.pathname + (c ? "?category=" + c : ""),
                );
              }}
            >
              {c
                ? t(
                    ...(categories[c as Project["category"]] as [
                      string,
                      string,
                    ]),
                  )
                : t("All", "الكل")}
            </button>
          ))}
          <input
            type="search"
            value={q}
            placeholder={t("Search projects", "بحث في المشاريع")}
            aria-label={t("Search projects", "بحث في المشاريع")}
            onChange={(e) => search(e.target.value)}
          />
        </div>
      )}
      <div className="grid">
        {shown.map((p, i) => {
          const url = root(l) + "/projects/" + p.slug;
          return (
            <article key={p.slug}>
              <a
                href={url}
                className="cover"
                data-format={p.slug === "gedo-nahnooh" ? "poster" : undefined}
                aria-label={p[l].title}
              >
                {p.slug === "gedo-nahnooh" && (
                  <img
                    alt=""
                    aria-hidden="true"
                    className="backdrop"
                    src={p.cover}
                  />
                )}
                <img
                  loading={i < 2 ? "eager" : "lazy"}
                  src={p.cover}
                  alt={p[l].title}
                />
              </a>
              <div className="row">
                <span className="eyebrow">
                  {categories[p.category][l === "ar" ? 1 : 0]}{" "}
                  {p.stack && " / " + p.stack}
                </span>
                <Live p={p} l={l} />
              </div>
              <h3>
                <a href={url}>{p[l].title}</a>
              </h3>
              <p>{p[l].summary}</p>
              <a href={url} className="detail">
                {t("View case study", "تفاصيل المشروع")}{" "}
                <span>
                  <Arrow />
                </span>
              </a>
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
export function Gallery({ p, l }: { p: Project; l: Lang }) {
  const dialog = useRef<HTMLDialogElement>(null),
    t = tx(l);
  const [index, set] = useState(0),
    n = p.images.length;
  const next = (step: number) => {
    set((i) => (i + step + n) % n);
    dialog.current?.scrollTo(0, 0);
  };
  const alt = p[l].title + " · " + (index + 1) + " / " + n;
  return (
    <div className="gallery">
      <div className="filters">
        {p.images.map((src, i) => (
          <button key={i} aria-pressed={index === i} onClick={() => set(i)}>
            {p.status === "live" && i < 2
              ? i
                ? t("Mobile", "الموبايل")
                : t("Desktop", "الكمبيوتر")
              : String(i + 1).padStart(2, "0")}
          </button>
        ))}
        <button onClick={() => dialog.current?.showModal()}>
          {t("Enlarge", "تكبير")} <Arrow />
        </button>
      </div>
      <button className="frame" onClick={() => dialog.current?.showModal()}>
        <img src={p.images[index]} alt={alt} />
      </button>
      <dialog
        ref={dialog}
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
              <span aria-live="polite">
                {index + 1} / {n}
              </span>
              <button onClick={() => next(1)}>{t("Next", "التالي")}</button>
            </>
          )}
        </div>
        <img src={p.images[index]} alt={alt} />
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
  s: Site["profile"];
}) {
  const t = tx(l),
    i = l === "ar" ? 1 : 0;
  const [message, setMessage] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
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
          setMessage("…");
          const res = await fetch("/api/brief", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(data)),
          }).catch(() => null);
          setMessage(
            res?.ok
              ? t("Request received.", "تم استلام طلبك.")
              : t(
                  "Unable to send. Please use WhatsApp.",
                  "تعذر الإرسال. استخدم واتساب.",
                ),
          );
          if (res?.ok) form.reset();
          return;
        }
        const msg = Array.from(data.entries())
          .filter((a) => a[1])
          .map((a) => a.join(" — "))
          .join("\n");
        window.open(
          "https://wa.me/" + s.phone + "?text=" + encodeURIComponent(msg),
          "_blank",
          "noopener,noreferrer",
        );
      }}
    >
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
      <button data-event="contact" className="primary wide">
        {t("Review in WhatsApp", "مراجعة الرسالة في واتساب")} <Arrow />
      </button>
      {cloud && (
        <>
          <button className="wide" value="inbox">
            {t("Send to portfolio inbox", "إرسال إلى بريد الموقع")}
          </button>
          <small className="wide">
            {t(
              "Sending to the inbox stores these details for a reply.",
              "عند الإرسال للموقع تُحفظ البيانات للرد على طلبك.",
            )}
          </small>
          <output className="wide">{message}</output>
        </>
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
