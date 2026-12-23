"use client";
import { Appearance, Trend, Password, Draft, type Day } from "./panels";
import { preview } from "./preview";
import ProfileForm from "./profile";
import { useState, useRef, useEffect } from "react";
import { Project, Site, siteSchema, categories } from "../model";
type Payload = {
  revision: string;
  body: Site;
  cloud: boolean;
  proposals: Project[];
  history: { revision: string; created: string }[];
  assets: { path: string }[];
  daily: Day[];
  counts: { path: string; event: string; amount: string }[];
  telegram: boolean;
  requests: {
    status: string;
    id: string;
    created: string;
    brief: Record<string, string>;
  }[];
};
const stages: Record<string, string> = {
  new: "جديد",
  progress: "قيد المتابعة",
  done: "مكتمل",
};
const labels: Record<string, string> = {
  years: "سنوات الخبرة",
  faq: "الأسئلة الشائعة",
  process: "طريقة العمل",
  headline: "المسمى المهني",
  intro: "المقدمة",
  about: "النبذة",
  experience: "الخبرات",
  skills: "المهارات",
  services: "الخدمات",
  seoTitle: "عنوان البحث",
  seoDescription: "وصف البحث",
  name: "الاسم",
  phone: "الهاتف",
  email: "البريد",
  service: "الخدمة",
  brief: "تفاصيل الطلب",
  budget: "الميزانية",
  title: "العنوان",
  summary: "الملخص",
  challenge: "التحدي",
  solution: "الحل",
  features: "المميزات",
  role: "الدور",
  focus: "ما الذي يلاحظه الزائر في المعرض؟",
  results: "النتائج",
  seo: "وصف محركات البحث",
  year: "السنة",
  slug: "مسار المشروع بالإنجليزية",
  stack: "التقنيات",
  url: "رابط الموقع",
  demo: "رابط التجربة",
  video: "رابط الفيديو",
  github: "رابط GitHub",
  figma: "رابط Figma",
  cover: "صورة الغلاف",
  published: "منشور",
  featured: "مميز",
  live: "موقع مباشر",
  design: "تصميم",
  private: "خاص",
  demoStatus: "تجريبي",
  projects: "المشاريع",
  profile: "الملف",
  images: "صور المعرض",
  en: "الإنجليزية",
  ar: "العربية",
  category: "التصنيف",
  status: "الحالة",
};
const text = {
  title: "",
  summary: "",
  challenge: "",
  solution: "",
  features: "",
  role: "",
  focus: "",
  results: "",
  seo: "",
};
const fresh: Project = {
  slug: "",
  url: "",
  category: "web",
  cover: "",
  images: [],
  stack: "",
  published: false,
  featured: false,
  year: "",
  status: "design",
  github: "",
  video: "",
  demo: "",
  figma: "",
  en: text,
  ar: text,
};
export default function Editor() {
  const key = useRef("");
  const [term, search] = useState(""),
    [stage, filterStage] = useState("");

  const [view, display] = useState<React.ReactNode>(null),
    [lang, language] = useState("ar"),
    [route, choose] = useState("");

  const [payload, load] = useState<Payload>(),
    [site, edit] = useState<Site>(),
    [message, say] = useState(""),
    [index, select] = useState(0),
    [tab, show] = useState(0),
    [busy, lock] = useState(false);
  const dirty = Boolean(
    site && payload && JSON.stringify(site) !== JSON.stringify(payload.body),
  );
  useEffect(() => {
    if (!dirty) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  async function api(method: string, body?: BodyInit, query = "") {
    const res = await fetch("/api/admin" + query, {
      method,
      body,
      headers: { Authorization: "Bearer " + key.current },
      cache: "no-store",
    });
    if (!res.ok && query === "?telegram" && res.status !== 401) {
      const reason: Record<number, string> = {
        404: "لم يجد تيليجرام المحادثة. افتح البوت واضغط Start ثم راجع رقم المحادثة.",
        403: "البوت غير مسموح له بالإرسال. راجع الحظر وصلاحيات المحادثة.",
        424: "رفض تيليجرام رمز البوت. راجع التوكن في إعدادات النشر.",
        429: "طلبات كثيرة. انتظر قليلًا قبل اختبار الإرسال مجددًا.",
        504: "تعذر تأكيد الاتصال بتيليجرام. راجع المحادثة قبل إعادة المحاولة.",
        400: "رفض تيليجرام بيانات الطلب. راجع معرّف المحادثة.",
      };
      throw Error(
        reason[res.status] ||
          "تعذر تأكيد إرسال الإشعار. راجع إعدادات تيليجرام.",
      );
    }
    if (!res.ok)
      throw Error(
        res.status === 409
          ? "تم حفظ تعديلات أحدث. صدّر نسختك ثم أعد تحميل الصفحة."
          : res.status === 401
            ? "تعذّر تسجيل الدخول."
            : res.status === 413
              ? "حجم الملف أكبر من المسموح"
              : res.status === 422
                ? "راجع نوع الملف أو البيانات المدخلة"
                : "تعذر تنفيذ الطلب (" + res.status + ")",
      );
    if (method === "POST" && payload) {
      const { path } = await res.clone().json();
      load({ ...payload, assets: [{ path }, ...payload.assets] });
    }
    return res;
  }
  async function run(task: () => Promise<void>) {
    if (busy) return;
    lock(true);
    say("");
    try {
      await task();
    } catch (e) {
      say(
        e instanceof Error && /[\u0600-\u06ff]/.test(e.message)
          ? e.message
          : "تعذّر تنفيذ العملية. راجع البيانات والاتصال وحاول مرة أخرى.",
      );
    } finally {
      lock(false);
    }
  }
  if (!payload || !site)
    return (
      <form
        className="login"
        onSubmit={(e) => {
          e.preventDefault();
          key.current = String(new FormData(e.currentTarget).get("key"));
          run(async () => {
            const data: Payload = await (await api("GET")).json();
            load(data);
            edit(data.body);
          });
        }}
      >
        <label>
          كلمة مرور الإدارة
          <input
            type="password"
            name="key"
            required
            autoComplete="current-password"
          />
        </label>
        <button disabled={busy}>دخول</button>
        <output>{message}</output>
      </form>
    );
  const items = site.projects,
    p = items[index];
  function replace(projects: Project[]) {
    edit({ ...site!, projects });
  }
  function patch(values: Partial<Project>) {
    replace(
      items.map((item, j) => (index === j ? { ...item, ...values } : item)),
    );
  }
  function move(from: number, to: number) {
    if (
      !Number.isInteger(from) ||
      to < 0 ||
      to >= items.length ||
      from < 0 ||
      from >= items.length
    )
      return;
    const copy = [...items];
    copy.splice(to, 0, ...copy.splice(from, 1));
    replace(copy);
    select(to);
  }
  function validate() {
    const result = siteSchema.safeParse({
      ...site,
    });
    if (!result.success)
      throw Error(
        result.error.issues
          .map(
            (i) =>
              i.path
                .map((x) =>
                  typeof x === "number"
                    ? x + 1
                    : labels[String(x)] || String(x),
                )
                .join(" ← ") +
              (i.message === "Duplicate slug"
                ? " · مسار مكرر"
                : i.message === "Live projects need a URL"
                  ? " · أضف رابط الموقع"
                  : " · تحقق من القيمة المطلوبة أو تنسيق الرابط"),
          )
          .join(" · "),
      );
    return result.data;
  }
  function movePhoto(from: number, to: number) {
    if (
      !p ||
      !Number.isInteger(from) ||
      from < 0 ||
      to < 0 ||
      from >= p.images.length ||
      to >= p.images.length
    )
      return;
    const images = p.images.slice();
    images.splice(to, 0, ...images.splice(from, 1));
    patch({ images });
  }
  const count = (event: string) =>
    payload.counts
      .filter((x) => x.event === event)
      .reduce((a, x) => a + Number(x.amount), 0);
  const ranked = payload.counts
    .filter((x) => x.event === "visit" && items.some((p) => p.slug === x.path))
    .sort((a, b) => Number(b.amount) - Number(a.amount))
    .slice(0, 10);
  const inbox = payload.requests.filter(
    (r) =>
      (!stage || r.status === stage) &&
      [r.id.slice(0, 8), ...Object.values(r.brief)]
        .join(" ")
        .toLowerCase()
        .includes(term.trim().toLowerCase()),
  );
  return (
    <>
      <div className="row">
        <strong>
          {items.length} مشروع · {items.filter((p) => p.published).length} منشور
          · {payload.cloud ? "PostgreSQL" : "محلي"}
        </strong>
        <button
          disabled={busy}
          onClick={() => {
            if (dirty && !confirm("تجاهل التعديلات غير المحفوظة؟")) return;
            key.current = "";
            search("");
            filterStage("");
            choose("");
            display(null);
            load(undefined);
            edit(undefined);
            select(0);
            show(0);
            say("");
          }}
        >
          تسجيل الخروج
        </button>
      </div>
      <fieldset
        disabled={busy}
        style={{ margin: 0, border: 0, padding: 0, minWidth: 0 }}
      >
        <div className="tabs">
          {[
            "نظرة عامة",
            "المشاريع",
            "الملف والإعدادات",
            "الرسائل (" + payload.requests.length + ")",
            "النسخ الاحتياطي",
            "المظهر والأقسام",
            "مكتبة الملفات",
            "المعاينة",
            ...(payload.cloud ? ["كلمة المرور"] : []),
          ].map((name, id) => (
            <button key={id} aria-pressed={tab === id} onClick={() => show(id)}>
              {name}
            </button>
          ))}
        </div>
        {tab === 0 && (
          <>
            <h2>نشاط الموقع</h2>
            <div className="metrics">
              {[
                ["زيارات الصفحات", count("visit")],
                ["ضغطات تحميل السيرة", count("download")],
                ["ضغطات واتساب", count("whatsapp")],
                ["فتح المواقع الحية", count("live")],
                ["الرسائل المعروضة", payload.requests.length],
                [
                  "مشاريع مميزة منشورة",
                  items.filter((x) => x.published && x.featured).length,
                ],
              ].map(([label, value]) => (
                <div key={label}>
                  {label}
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
            <p>
              {payload.cloud
                ? "العدادات تراكمية وتشمل الزيارات المتكررة. الضغط لا يؤكد اكتمال التنزيل أو إرسال رسالة."
                : "وضع محلي دون إحصائيات أو رفع ملفات."}
            </p>
            {payload.cloud && <Trend daily={payload.daily} />}
            <h2>المشاريع الأكثر مشاهدة</h2>
            {ranked.length ? (
              ranked.map((x) => (
                <div className="rank" key={x.path}>
                  <span>{items.find((p) => p.slug === x.path)?.ar.title}</span>
                  <strong>{x.amount}</strong>
                  <meter
                    aria-label={x.path}
                    min={0}
                    max={Number(ranked[0].amount)}
                    value={Number(x.amount)}
                  />
                </div>
              ))
            ) : (
              <p>لا توجد مشاهدات مسجلة للمشاريع بعد.</p>
            )}
            <button
              onClick={() =>
                run(async () => {
                  const { counts, requests, daily, assets, history } = await (
                    await api("GET")
                  ).json();
                  load({
                    ...payload,
                    counts,
                    requests,
                    daily,
                    assets,
                    history,
                  });
                })
              }
            >
              تحديث النشاط والرسائل
            </button>
          </>
        )}
        {tab === 3 && (
          <>
            <h2>آخر ١٠٠ رسالة</h2>
            {payload.cloud && (
              <div className="tile">
                <p>
                  {payload.telegram
                    ? "إعدادات تيليجرام موجودة. اختبر وصول الإشعار."
                    : "إشعارات تيليجرام غير مفعّلة. أضف TELEGRAM_BOT_TOKEN و TELEGRAM_CHAT_ID في Vercel ثم أعد النشر."}
                </p>
                {payload.telegram && (
                  <button
                    onClick={() =>
                      run(async () => {
                        const res = await api(
                          "PATCH",
                          JSON.stringify({ test: true }),
                          "?telegram",
                        );
                        if (res.ok)
                          say("قبل تيليجرام إشعار الاختبار. راجع المحادثة.");
                      })
                    }
                  >
                    إرسال إشعار اختبار
                  </button>
                )}
                <button
                  onClick={() =>
                    run(async () => {
                      const { requests, telegram } = await (
                        await api("GET")
                      ).json();
                      load({ ...payload, requests, telegram });
                    })
                  }
                >
                  تحديث الرسائل
                </button>
              </div>
            )}
            <div className="row">
              <label>
                بحث برقم الطلب أو بياناته
                <input
                  type="search"
                  value={term}
                  onChange={(e) => search(e.target.value)}
                />
              </label>
              <label>
                تصفية بالحالة
                <select
                  value={stage}
                  onChange={(e) => filterStage(e.target.value)}
                >
                  <option value="">كل الحالات</option>
                  {Object.entries(stages).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p role="status">
              {inbox.length} من {payload.requests.length} · جديد{" "}
              {payload.requests.filter((x) => x.status === "new").length}
            </p>
            {!inbox.length && <p>لا توجد رسائل مطابقة.</p>}
            {inbox.map((a) => (
              <section key={a.id}>
                <strong>
                  طلب <bdi>{a.id.slice(0, 8).toUpperCase()}</bdi> ·{" "}
                  {new Date(a.created).toLocaleString("ar-EG", {
                    timeZone: "Africa/Cairo",
                  })}
                </strong>
                <label>
                  حالة الطلب
                  <select
                    value={a.status}
                    onChange={(e) => {
                      const status = e.target.value;
                      run(async () => {
                        await api(
                          "PATCH",
                          JSON.stringify({ id: a.id, status }),
                          "?inbox",
                        );
                        load({
                          ...payload,
                          requests: payload.requests.map((v) =>
                            v === a ? { ...a, status } : v,
                          ),
                        });
                        say("تم تحديث حالة الطلب.");
                      });
                    }}
                  >
                    {Object.entries(stages).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                {Object.entries(a.brief).map(([k, v]) => (
                  <p key={k}>
                    {labels[k] || k} ·{" "}
                    <bdi
                      style={{
                        whiteSpace: "pre-wrap",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {v || "—"}
                    </bdi>
                  </p>
                ))}
                <a
                  className="primary"
                  href={
                    "mailto:" +
                    encodeURIComponent(a.brief.email).replace("%40", "@") +
                    "?subject=" +
                    encodeURIComponent(
                      "طلب مشروع " + a.id.slice(0, 8).toUpperCase(),
                    )
                  }
                >
                  رد بالبريد
                </a>{" "}
                <button
                  onClick={() =>
                    confirm("حذف هذه الرسالة؟") &&
                    run(async () => {
                      await api("DELETE", JSON.stringify({ id: a.id }));
                      load({
                        ...payload,
                        requests: payload.requests.filter((v) => v !== a),
                      });
                    })
                  }
                >
                  حذف الرسالة
                </button>
              </section>
            ))}
          </>
        )}
        {tab === 2 && (
          <ProfileForm
            p={site.profile}
            change={(patch) =>
              edit({ ...site, profile: { ...site.profile, ...patch } })
            }
            upload={
              payload.cloud
                ? (key, file) =>
                    run(async () => {
                      if (file.size > 4000000)
                        throw Error("حجم الملف أكبر من المسموح");
                      const ext = file.name.split(".").pop()?.toLowerCase();
                      if (key === "cvPath" && ext !== "docx" && ext !== "pdf")
                        throw Error("اختر Word أو PDF");
                      const { path } = await (
                        await api(
                          "POST",
                          file,
                          key === "cvPath" ? "?resume=" + ext : "",
                        )
                      ).json();
                      edit({
                        ...site,
                        profile: { ...site.profile, [key]: path },
                      });
                      say("تم الرفع، احفظ لنشر التعديل");
                    })
                : undefined
            }
          />
        )}
        {tab === 4 && (
          <>
            {payload.cloud && (
              <>
                <h2>الإصدارات السابقة</h2>
                <p>
                  نحتفظ بآخر ٢٠ نسخة قبل الحفظ. استرجاع نسخة يغيّر المسودة فقط
                  حتى تحفظها.
                </p>
                {payload.history.length === 0 && (
                  <p>ستظهر أول نسخة بعد حفظ التعديلات.</p>
                )}
                {payload.history.map((h) => (
                  <div className="tile row" key={h.revision}>
                    <span>
                      {new Date(h.created).toLocaleString("ar-EG", {
                        timeZone: "Africa/Cairo",
                      })}{" "}
                      · {h.revision.slice(0, 7)}
                    </span>
                    <button
                      onClick={() =>
                        run(async () => {
                          if (!confirm("استبدال المسودة بهذه النسخة؟")) return;
                          const data = await (
                            await api(
                              "GET",
                              undefined,
                              "?revision=" + h.revision,
                            )
                          ).json();
                          edit(siteSchema.parse(data.body));
                          select(0);
                          choose("");
                          say("تم تحميل المسودة للمراجعة");
                        })
                      }
                    >
                      استرجاع للمراجعة
                    </button>
                  </div>
                ))}
              </>
            )}
            <h2>استعادة نسخة المحتوى</h2>
            <p>
              زر التصدير يحفظ البيانات وروابط الملفات فقط، دون الرسائل
              والإحصائيات والملفات المرفوعة نفسها. الاستعادة هنا مسودة حتى تضغط
              حفظ.
            </p>
            <label>
              اختر نسخة JSON
              <input
                type="file"
                accept=".json"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file)
                    run(async () => {
                      if (file.size > 4000000) throw Error("الملف كبير جدًا");
                      const restored = siteSchema.parse(
                        JSON.parse(await file.text()),
                      );
                      if (
                        !confirm(
                          "استبدال المسودة الحالية بملف يحتوي " +
                            restored.projects.length +
                            " مشروع؟",
                        )
                      )
                        return;
                      edit(restored);
                      select(0);
                      say("تم تحميل المسودة للمراجعة");
                    });
                }}
              />
            </label>
          </>
        )}
        {tab === 5 && (
          <Appearance
            value={site.design}
            set={(design) => edit({ ...site, design })}
          />
        )}
        {tab === 6 && (
          <>
            <h2>مكتبة الملفات</h2>
            <p>
              الملفات المرفوعة عامة فور الرفع. استخدم الصور للمشروع المحدد أو
              للملف الشخصي. الفيديوهات الأكبر من ٤ ملايين بايت يمكن إضافتها
              برابط خارجي في المشروع.
            </p>
            <label>
              المشروع المحدد
              <select value={index} onChange={(e) => select(+e.target.value)}>
                {items.map((v, i) => (
                  <option value={i} key={i}>
                    {v.ar.title || "مشروع جديد"}
                  </option>
                ))}
              </select>
            </label>
            {payload.cloud && (
              <label>
                رفع صورة أو فيديو MP4 أو سيرة PDF أو Word
                <input
                  type="file"
                  accept=".webp,.png,.jpg,.jpeg,.mp4,.pdf,.docx"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = "";
                    if (f)
                      run(async () => {
                        if (f.size > 4000000)
                          throw Error("حجم الملف أكبر من المسموح");
                        const ext = f.name.split(".").pop()?.toLowerCase();
                        const query =
                          ext === "mp4"
                            ? "?video=1"
                            : ext === "docx" || ext === "pdf"
                              ? "?resume=" + ext
                              : "";
                        await api("POST", f, query);
                        say("تم رفع الملف للمكتبة");
                      });
                  }}
                />
              </label>
            )}
            <div className="fields">
              {Array.from(
                new Set([
                  ...payload.assets.map((a) => a.path),
                  site.profile.portrait,
                  site.profile.shareImage,
                  site.profile.cvPath,
                  ...items.flatMap((x) => [x.cover, ...x.images, x.video]),
                ]),
              )
                .filter(
                  (src): src is string =>
                    !!src && /^(https:\/\/|\/(generated|work|api)\/)/.test(src),
                )
                .map((src) => {
                  const resume = src.startsWith("/api/resume/"),
                    movie =
                      src.startsWith("/api/video/") ||
                      items.some((x) => x.video === src);
                  return (
                    <div className="tile asset" key={src}>
                      {movie ? (
                        src.startsWith("/api/video/") ? (
                          <video src={src} controls preload="none" />
                        ) : (
                          <p>فيديو خارجي</p>
                        )
                      ) : resume ? (
                        <p>ملف السيرة الذاتية</p>
                      ) : (
                        <img loading="lazy" src={src} alt="صورة من المكتبة" />
                      )}
                      <a href={src} target="_blank" rel="noreferrer">
                        <bdi>
                          {src.split("/").pop()?.slice(0, 44) || "فتح الملف"}
                        </bdi>
                      </a>
                      <br />
                      <button
                        onClick={() =>
                          run(async () => {
                            await navigator.clipboard.writeText(
                              new URL(src, location.origin).href,
                            );
                            say("تم نسخ الرابط");
                          })
                        }
                      >
                        نسخ الرابط
                      </button>
                      {resume ? (
                        <button
                          onClick={() => {
                            edit({
                              ...site,
                              profile: { ...site.profile, cvPath: src },
                            });
                            say("تم اختيار ملف السيرة");
                          }}
                        >
                          استخدام للسيرة
                        </button>
                      ) : movie ? (
                        <button
                          disabled={!p}
                          onClick={() => {
                            patch({ video: src });
                            say("تم تحديد الفيديو");
                          }}
                        >
                          استخدام للمشروع
                        </button>
                      ) : (
                        <>
                          <button
                            disabled={!p || p.images.includes(src)}
                            onClick={() => {
                              patch({
                                images: [...p.images.filter(Boolean), src],
                                cover: p.cover || src,
                              });
                              say("أضيفت للمعرض");
                            }}
                          >
                            إضافة للمعرض
                          </button>
                          <button
                            onClick={() => {
                              edit({
                                ...site,
                                profile: { ...site.profile, portrait: src },
                              });
                              say("تم اختيار الصورة الشخصية");
                            }}
                          >
                            صورة شخصية
                          </button>
                          <button
                            onClick={() => {
                              edit({
                                ...site,
                                profile: { ...site.profile, shareImage: src },
                              });
                              say("تم اختيار صورة المشاركة");
                            }}
                          >
                            صورة المشاركة
                          </button>
                        </>
                      )}
                    </div>
                  );
                })}
            </div>
          </>
        )}
        {tab === 7 && (
          <>
            <h2>معاينة المسودة</h2>
            <p>
              المعاينة للعرض فقط. يمكنك اختيار مشروع غير منشور لمراجعته منفردًا،
              ولن يظهر ضمن المعرض قبل نشره.
            </p>
            <div className="fields">
              <label>
                اللغة
                <select value={lang} onChange={(e) => language(e.target.value)}>
                  <option value="ar">العربية</option>
                  <option value="en">الإنجليزية</option>
                </select>
              </label>
              <label>
                الصفحة
                <select value={route} onChange={(e) => choose(e.target.value)}>
                  <option value="">الرئيسية</option>
                  <option value="/projects">المعرض</option>
                  <option value="/cv">السيرة الذاتية</option>
                  {items.map((x, i) => (
                    <option key={i} value={"/projects/" + x.slug}>
                      {x.ar.title}
                      {!x.published ? " · مسودة" : ""}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <button
              onClick={() =>
                run(async () => {
                  const result = await preview(
                    key.current,
                    validate(),
                    lang,
                    route,
                  );
                  if (!result)
                    throw Error(
                      "راجع اختيار الصفحة وأعد تسجيل الدخول عند الحاجة.",
                    );
                  display(result);
                })
              }
            >
              فتح المعاينة
            </button>
            {view && (
              <Draft lang={lang} close={() => display(null)}>
                {view}
              </Draft>
            )}
          </>
        )}
        {tab === 8 && payload.cloud && (
          <Password
            update={(old, next) =>
              run(async () => {
                if (old !== key.current)
                  throw Error("كلمة المرور الحالية غير صحيحة");
                await api("PATCH", JSON.stringify({ next }));
                key.current = next;
                say("تم تغيير كلمة المرور. استخدم الكلمة الجديدة عند الدخول.");
              })
            }
          />
        )}
        {tab === 1 && (
          <div className="projects-edit" dir="rtl">
            {payload.proposals?.some(
              (v) => !items.some((x) => x.slug === v.slug),
            ) && (
              <div className="tile">
                <h3>مسودات الأنظمة الخاصة</h3>
                <p>
                  اختر مسودة لتحريرها. أضف صورًا مسموحًا بنشرها بعد إخفاء
                  البيانات، وراجع دورك قبل تفعيل «منشور». يمكنك حفظ النص وحده
                  كمسودة.
                </p>
                {payload.proposals
                  .filter((v) => !items.some((x) => x.slug === v.slug))
                  .map((v) => (
                    <button
                      key={v.slug}
                      onClick={() => {
                        replace([...items, structuredClone(v)]);
                        select(items.length);
                        choose("/projects/" + v.slug);
                        say("تمت إضافة المسودة للتحرير. راجعها قبل النشر.");
                      }}
                    >
                      + {v.ar.title}
                    </button>
                  ))}
              </div>
            )}
            <details open>
              <summary>المشاريع · اسحب لتغيير الترتيب</summary>
              {items.map((v, j) => (
                <button
                  key={j}
                  draggable
                  onDragStart={(e) =>
                    e.dataTransfer.setData("application/x-project", String(j))
                  }
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const from = e.dataTransfer.getData(
                      "application/x-project",
                    );
                    if (from) move(Number(from), j);
                  }}
                  aria-pressed={index === j}
                  onClick={() => select(j)}
                >
                  {j + 1}. {v.ar.title || "جديد"}
                  {!v.published ? " (مسودة)" : ""}
                </button>
              ))}
            </details>
            <button
              onClick={() => {
                replace([...items, structuredClone(fresh)]);
                select(items.length);
              }}
            >
              + إضافة مشروع
            </button>
            {p && (
              <>
                <button onClick={() => move(index, index - 1)}>تقديم</button>
                <button onClick={() => move(index, index + 1)}>تأخير</button>
                <button
                  onClick={() => {
                    if (confirm("حذف المشروع من المسودة؟")) {
                      replace(items.filter((_, j) => index !== j));
                      select(0);
                    }
                  }}
                >
                  حذف المشروع
                </button>
                {(!p.images.some(Boolean) || !p.cover) && (
                  <p role="status">
                    النشر يحتاج صورة غلاف وصورة في المعرض. يمكنك استخدام نفس
                    الصورة للاثنين.
                  </p>
                )}
                <form onSubmit={(e) => e.preventDefault()}>
                  {(["published", "featured"] as const).map((k) => (
                    <label key={k}>
                      {labels[k]}
                      <input
                        type="checkbox"
                        disabled={
                          k === "published" &&
                          !p.published &&
                          (!p.cover || !p.images.some(Boolean))
                        }
                        checked={p[k]}
                        onChange={(e) => patch({ [k]: e.target.checked })}
                      />
                    </label>
                  ))}
                  {(
                    [
                      "slug",
                      "year",
                      "stack",
                      "url",
                      "demo",
                      "video",
                      "github",
                      "figma",
                      "cover",
                    ] as const
                  ).map((k) => (
                    <label key={k}>
                      {labels[k]}
                      <input
                        value={p[k]}
                        onChange={(e) => patch({ [k]: e.target.value })}
                      />
                    </label>
                  ))}
                  <label>
                    التصنيف
                    <select
                      value={p.category}
                      onChange={(e) =>
                        patch({
                          category: e.target.value as Project["category"],
                        })
                      }
                    >
                      {Object.keys(categories).map((c) => (
                        <option key={c} value={c}>
                          {categories[c as keyof typeof categories][1]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    الحالة
                    <select
                      value={p.status}
                      onChange={(e) =>
                        patch({ status: e.target.value as Project["status"] })
                      }
                    >
                      {["live", "design", "private", "demo"].map((c) => (
                        <option key={c} value={c}>
                          {labels[c === "demo" ? "demoStatus" : c]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    صور المعرض · رابط في كل سطر
                    <textarea
                      dir="ltr"
                      rows={5}
                      value={p.images.join("\n")}
                      onChange={(e) =>
                        patch({
                          images: e.target.value
                            ? e.target.value.split("\n")
                            : [],
                        })
                      }
                    />
                  </label>
                  {payload.cloud && (
                    <label>
                      رفع صورة عامة حتى ٤ ملايين بايت
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file)
                            run(async () => {
                              const { path } = await (
                                await api("POST", file)
                              ).json();
                              patch({
                                images: [...p.images.filter(Boolean), path],
                                cover: p.cover || path,
                              });
                              say("تم الرفع. احفظ لنشر التعديل.");
                            });
                        }}
                      />
                    </label>
                  )}
                  <div className="wide">
                    {p.images.map(
                      (url, j) =>
                        url && (
                          <div
                            className="thumb"
                            key={j}
                            draggable
                            onDragStart={(e) =>
                              e.dataTransfer.setData(
                                "application/x-photo",
                                String(j),
                              )
                            }
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                              e.preventDefault();
                              const id = e.dataTransfer.getData(
                                "application/x-photo",
                              );
                              if (id) movePhoto(Number(id), j);
                            }}
                          >
                            <button
                              type="button"
                              aria-pressed={p.cover === url}
                              title="تعيين غلاف"
                              onClick={() => patch({ cover: url })}
                            >
                              <img src={url} alt={"صورة " + (j + 1)} />
                            </button>
                            <button
                              type="button"
                              aria-label={"تقديم الصورة " + (j + 1)}
                              disabled={!j}
                              onClick={() => movePhoto(j, j - 1)}
                            >
                              ←
                            </button>
                            <button
                              type="button"
                              aria-label={"تأخير الصورة " + (j + 1)}
                              disabled={j === p.images.length - 1}
                              onClick={() => movePhoto(j, j + 1)}
                            >
                              →
                            </button>
                            <button
                              type="button"
                              aria-label={"حذف الصورة " + (j + 1)}
                              onClick={() => {
                                const images = p.images.filter(
                                  (_, k) => j !== k,
                                );
                                patch({
                                  images,
                                  cover:
                                    p.cover === url ? images[0] || "" : p.cover,
                                });
                              }}
                            >
                              ×
                            </button>
                          </div>
                        ),
                    )}
                  </div>
                  {(["en", "ar"] as const).map((l) => (
                    <div key={l} dir={l === "ar" ? "rtl" : "ltr"}>
                      <h3>{labels[l]}</h3>
                      {(Object.keys(text) as (keyof typeof text)[]).map((k) => (
                        <label key={k}>
                          {labels[k]}
                          <textarea
                            dir={l === "ar" ? "rtl" : "ltr"}
                            value={p[l][k]}
                            rows={k === "solution" ? 6 : 3}
                            onChange={(e) =>
                              patch({ [l]: { ...p[l], [k]: e.target.value } })
                            }
                          />
                        </label>
                      ))}
                    </div>
                  ))}
                </form>
              </>
            )}
          </div>
        )}
      </fieldset>
      <output className="actions-bar">
        <button
          className="primary"
          disabled={busy}
          onClick={() =>
            run(async () => {
              const body = validate();
              const { revision } = await (
                await api(
                  "PUT",
                  JSON.stringify({ revision: payload.revision, body }),
                )
              ).json();
              edit(body);
              load({ ...payload, body, revision });
              if (payload.cloud) {
                try {
                  const info = await (await api("GET")).json();
                  load({ ...payload, body, revision, history: info.history });
                } catch {
                  say("تم الحفظ. أعد تحميل قائمة الإصدارات من نظرة عامة.");
                  return;
                }
              }
              say("تم الحفظ");
            })
          }
        >
          حفظ ونشر
        </button>
        <button disabled={busy} onClick={() => show(7)}>
          معاينة
        </button>
        <button
          onClick={() =>
            run(async () => {
              const a = document.createElement("a");
              a.href = URL.createObjectURL(
                new Blob([JSON.stringify(validate(), null, 2)], {
                  type: "application/json",
                }),
              );
              a.download = "portfolio.json";
              a.click();
              setTimeout(() => URL.revokeObjectURL(a.href), 1000);
            })
          }
        >
          تصدير JSON
        </button>
        {dirty ? " • تغييرات غير محفوظة " : ""}
        {busy ? " جارٍ التنفيذ…" : message}
      </output>
    </>
  );
}
