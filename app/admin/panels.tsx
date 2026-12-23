"use client";
import { useState, useRef, useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { sections, accents, defaults, type Section } from "../model";
import type { Site } from "../model";
type Design = NonNullable<Site["design"]>;
export function Appearance({
  value = defaults,
  set,
}: {
  value?: Design;
  set: (design?: Design) => void;
}) {
  function move(from: number, to: number) {
    const order = value.order.slice();
    if (
      !Number.isInteger(from) ||
      from < 0 ||
      from >= order.length ||
      to < 0 ||
      to >= order.length
    )
      return;
    order.splice(to, 0, ...order.splice(from, 1));
    set({ ...value, order });
  }
  function toggle(k: Section) {
    set({
      ...value,
      hidden: value.hidden.includes(k)
        ? value.hidden.filter((v) => v !== k)
        : [...value.hidden, k],
    });
  }
  return (
    <>
      <h2>مظهر الموقع</h2>
      <div className="fields">
        <label>
          اللون المميز
          <select
            value={value.accent}
            onChange={(e) =>
              set({ ...value, accent: e.target.value as Design["accent"] })
            }
          >
            {Object.entries(accents).map(([id, [name]]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          وزن عناوين Cairo
          <select
            value={value.weight}
            onChange={(e) => set({ ...value, weight: Number(e.target.value) })}
          >
            {[500, 600, 700, 800, 900].map((w) => (
              <option key={w}>{w}</option>
            ))}
          </select>
        </label>
        <label>
          حجم النص · {value.size} بكسل
          <input
            type="range"
            min="15"
            max="20"
            value={value.size}
            onChange={(e) => set({ ...value, size: Number(e.target.value) })}
          />
        </label>
      </div>
      <div className="tile" style={{ fontSize: value.size }}>
        <strong
          style={{
            color: accents[value.accent][1],
            fontWeight: value.weight,
            fontSize: "1.6em",
          }}
        >
          هشام ميرة
        </strong>
        <br />
        تصميم الهوية البصرية وتطوير الواجهات
      </div>
      <h2>ترتيب الصفحة الرئيسية</h2>
      <p>
        اسحب القسم أو حرّكه بالأسهم. الأقسام الفارغة تظل مخفية حتى تضيف محتوى.
        الإخفاء على الرئيسية لا يحذف المحتوى أو يغيّر صفحات المشاريع والسيرة.
      </p>
      {value.order.map((k, i) => (
        <div
          className="sort-row"
          key={k}
          draggable
          onDragStart={(e) =>
            e.dataTransfer.setData("application/x-section", String(i))
          }
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.getData("application/x-section");
            if (f) move(Number(f), i);
          }}
        >
          <label>
            <input
              type="checkbox"
              checked={!value.hidden.includes(k)}
              disabled={
                value.hidden.length === value.order.length - 1 &&
                !value.hidden.includes(k)
              }
              onChange={() => toggle(k)}
            />
            {sections[k]}
          </label>
          <button
            disabled={!i}
            aria-label={"رفع " + sections[k]}
            onClick={() => move(i, i - 1)}
          >
            ↑
          </button>
          <button
            disabled={i === value.order.length - 1}
            aria-label={"خفض " + sections[k]}
            onClick={() => move(i, i + 1)}
          >
            ↓
          </button>
        </div>
      ))}
      <button onClick={() => set()}>استعادة المظهر والترتيب الأصليين</button>
    </>
  );
}
export function Password({
  update,
}: {
  update: (old: string, next: string) => void;
}) {
  const [error, set] = useState("");
  return (
    <form
      className="login"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget),
          old = String(f.get("current")),
          next = String(f.get("next"));
        if (next !== f.get("confirm") || next === old) {
          set("اكتب كلمة مختلفة وطابقها في خانة التأكيد.");
          return;
        }
        set("");
        e.currentTarget.reset();
        update(old, next);
      }}
    >
      <h2>تغيير كلمة المرور</h2>
      <p>
        استخدم من ٢٤ إلى ١٢٨ حرفًا من الحروف الإنجليزية والأرقام والرموز دون
        مسافات. احفظ الكلمة الجديدة في مدير كلمات المرور. التغيير فوري ويُبطل
        الكلمة السابقة.
      </p>
      {[
        "كلمة المرور الحالية",
        "كلمة المرور الجديدة",
        "تأكيد الكلمة الجديدة",
      ].map((s, i) => (
        <label key={i}>
          {s}
          <input
            dir="ltr"
            type="password"
            name={["current", "next", "confirm"][i]}
            autoComplete={i ? "new-password" : "current-password"}
            required
            minLength={24}
            maxLength={128}
            pattern="[!-~]+"
          />
        </label>
      ))}
      <button>تغيير كلمة المرور الآن</button>
      <output>{error}</output>
    </form>
  );
}
export type Day = { day: string; event: string; amount: string };
const events = {
  visit: "زيارات الصفحات",
  download: "تحميل السيرة",
  whatsapp: "واتساب",
  live: "فتح المواقع",
};
export function Trend({ daily }: { daily: Day[] }) {
  const [days, period] = useState(7),
    [event, choose] = useState("visit");
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Africa/Cairo",
  }).format(new Date());
  const points = Array.from({ length: days }, (_, i) => {
    const day = new Date(Date.parse(today) + (i - days + 1) * 86400000)
      .toISOString()
      .slice(0, 10);
    return {
      day,
      n: Number(
        daily.find((d) => d.day === day && d.event === event)?.amount ?? 0,
      ),
    };
  });
  const max = Math.max(1, ...points.map((p) => p.n));
  return (
    <div className="tile">
      <div className="fields">
        <label>
          المؤشر
          <select value={event} onChange={(e) => choose(e.target.value)}>
            {Object.entries(events).map(([k, n]) => (
              <option key={k} value={k}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label>
          الفترة
          <select value={days} onChange={(e) => period(+e.target.value)}>
            {[7, 14, 30].map((d) => (
              <option key={d} value={d}>
                آخر {d} يوم
              </option>
            ))}
          </select>
        </label>
      </div>
      <strong>إجمالي الفترة · {points.reduce((a, b) => a + b.n, 0)}</strong>
      <div className="chart" dir="ltr" aria-hidden="true">
        {points.map(({ day, n }) => (
          <div
            key={day}
            title={day + " · " + n}
            style={{ height: n ? Math.max(3, (n / max) * 100) + "%" : "1px" }}
          />
        ))}
      </div>
      <div dir="ltr" className="row">
        <small>{points[0].day}</small>
        <small>{today}</small>
      </div>
      <details>
        <summary>الأعداد اليومية بتوقيت القاهرة</summary>
        <p>العدّ اليومي يبدأ من تفعيل الميزة. الأيام الأقدم بلا بيانات يومية.</p>
        {points.map(({ day, n }) => (
          <div className="row" key={day}>
            <bdi>{day}</bdi>
            <strong>{n}</strong>
          </div>
        ))}
      </details>
    </div>
  );
}
export function Draft({
  children,
  lang,
  close,
}: {
  children: ReactNode;
  lang: string;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    const root = document.documentElement,
      old = root.dir;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    d.showModal();
    return () => {
      root.dir = old;
      d.close();
    };
  }, [lang]);
  return createPortal(
    <dialog className="draft-view" ref={ref} onCancel={close}>
      <div className="draft-bar" dir="rtl">
        <strong>معاينة فقط</strong>
        <button autoFocus onClick={close}>
          العودة للتحرير
        </button>
      </div>
      <div lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} inert>
        {children}
      </div>
    </dialog>,
    document.body,
  );
}
