"use client";
import ProfileForm from "./profile";
import { useState, useRef, useEffect } from "react";
import { Project, Site, siteSchema, categories } from "../model";
type Payload = {
  revision: string;
  body: Site;
  cloud: boolean;
  counts: { path: string; event: string; amount: string }[];
  requests: { id: string; created: string; brief: Record<string, string> }[];
};
const text = {
  title: "",
  summary: "",
  challenge: "",
  solution: "",
  features: "",
  role: "",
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
    if (!res.ok)
      throw Error(
        res.status === 409
          ? "تم حفظ تعديلات أحدث. صدّر نسختك ثم أعد تحميل الصفحة."
          : res.status === 401
            ? "تعذّر تسجيل الدخول."
            : "Request failed (" + res.status + ")",
      );
    return res;
  }
  async function run(task: () => Promise<void>) {
    if (busy) return;
    lock(true);
    say("");
    try {
      await task();
    } catch (e) {
      say(String(e));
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
    if (to < 0 || to >= items.length || from < 0 || from >= items.length)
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
          .map((i) => i.path.join(".") + " " + i.message)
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
                  const { counts, requests } = await (await api("GET")).json();
                  load({ ...payload, counts, requests });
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
            {!payload.requests.length && <p>لا توجد رسائل حاليًا.</p>}
            {payload.requests.map((a) => (
              <section key={a.id}>
                {new Date(a.created).toLocaleString()}
                {Object.entries(a.brief).map(([k, v]) => (
                  <p key={k}>
                    {k} · {v}
                  </p>
                ))}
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
        {tab === 1 && (
          <div dir="ltr">
            <details open>
              <summary>Projects · drag to reorder</summary>
              {items.map((v, j) => (
                <button
                  key={j}
                  draggable
                  onDragStart={(e) =>
                    e.dataTransfer.setData("text/plain", String(j))
                  }
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    move(Number(e.dataTransfer.getData("text/plain")), j);
                  }}
                  aria-pressed={index === j}
                  onClick={() => select(j)}
                >
                  {j + 1}. {v.en.title || "New"}
                  {!v.published ? " (draft)" : ""}
                </button>
              ))}
            </details>
            <button
              onClick={() => {
                replace([...items, structuredClone(fresh)]);
                select(items.length);
              }}
            >
              + Project
            </button>
            {p && (
              <>
                <button onClick={() => move(index, index - 1)}>Earlier</button>
                <button onClick={() => move(index, index + 1)}>Later</button>
                <button
                  onClick={() => {
                    if (confirm("Remove project from this edit?")) {
                      replace(items.filter((_, j) => index !== j));
                      select(0);
                    }
                  }}
                >
                  Remove
                </button>
                <form onSubmit={(e) => e.preventDefault()}>
                  {(["published", "featured"] as const).map((k) => (
                    <label key={k}>
                      {k}
                      <input
                        type="checkbox"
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
                      {k}
                      <input
                        value={p[k]}
                        onChange={(e) => patch({ [k]: e.target.value })}
                      />
                    </label>
                  ))}
                  <label>
                    Category
                    <select
                      value={p.category}
                      onChange={(e) =>
                        patch({
                          category: e.target.value as Project["category"],
                        })
                      }
                    >
                      {Object.keys(categories).map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Status
                    <select
                      value={p.status}
                      onChange={(e) =>
                        patch({ status: e.target.value as Project["status"] })
                      }
                    >
                      {["live", "design", "private", "demo"].map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Gallery · one URL per line
                    <textarea
                      rows={5}
                      value={p.images.join("\n")}
                      onChange={(e) =>
                        patch({ images: e.target.value.split("\n") })
                      }
                    />
                  </label>
                  {payload.cloud && (
                    <label>
                      Upload a public image (under 4 MB)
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
                              say("Uploaded. Save to confirm changes.");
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
                              title="Use as cover"
                              onClick={() => patch({ cover: url })}
                            >
                              <img src={url} alt={"Image " + (j + 1)} />
                            </button>
                            <button
                              type="button"
                              aria-label={"Earlier image " + (j + 1)}
                              disabled={!j}
                              onClick={() => movePhoto(j, j - 1)}
                            >
                              ←
                            </button>
                            <button
                              type="button"
                              aria-label={"Later image " + (j + 1)}
                              disabled={j === p.images.length - 1}
                              onClick={() => movePhoto(j, j + 1)}
                            >
                              →
                            </button>
                            <button
                              type="button"
                              aria-label={"Remove image " + (j + 1)}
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
                      <h3>{l}</h3>
                      {(Object.keys(text) as (keyof typeof text)[]).map((k) => (
                        <label key={k}>
                          {k}
                          <textarea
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
              say("تم الحفظ");
            })
          }
        >
          حفظ التعديلات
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
