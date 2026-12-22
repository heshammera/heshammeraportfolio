"use client";
import { useEffect, useState } from "react";
import { Lang, tx } from "./model";

const roles = [
  ["UI/UX Designer", "مصمم واجهات وتجربة مستخدم"],
  ["Packaging Designer", "مصمم عبوات وتغليف"],
  ["3D Artist", "فنان ثلاثي الأبعاد"],
  ["Software Developer", "مطوّر برمجيات"],
  ["Senior Graphic Designer", "مصمم جرافيك أول"],
  ["Full-Stack Developer", "مطوّر ويب متكامل"],
];
export function Specialties({ l }: { l: Lang }) {
  const t = tx(l),
    lang = l === "ar" ? 1 : 0;
  const [paused, pause] = useState(false);
  const [role, setRole] = useState(0);
  const label = roles[role][lang];
  const [length, setLength] = useState(label.length);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;
    function start() {
      clearTimeout(timer);
      if (paused || reduced.matches) {
        setLength(label.length);
        return;
      }
      if (document.hidden) return;
      if (length >= label.length) {
        timer = window.setTimeout(() => {
          setRole((i) => (i + 1) % roles.length);
          setLength(1);
        }, 2600);
      } else timer = window.setTimeout(() => setLength((i) => i + 1), 62);
    }
    start();
    reduced.addEventListener("change", start);
    document.addEventListener("visibilitychange", start);
    return () => {
      clearTimeout(timer);
      reduced.removeEventListener("change", start);
      document.removeEventListener("visibilitychange", start);
    };
  }, [paused, label, length]);
  return (
    <div className="specialties">
      <span className="spoken">{roles.map((a) => a[lang]).join(" · ")}</span>
      <button
        type="button"
        onClick={() => pause(!paused)}
        aria-label={
          paused
            ? t("Play specialties", "تشغيل التخصصات")
            : t("Pause specialties", "إيقاف التخصصات مؤقتًا")
        }
      >
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d={paused ? "M3 1L11 6L3 11Z" : "M2 1h3v10H2zM7 1h3v10H7z"} />
        </svg>
      </button>
      <span aria-hidden="true" className={paused ? "still" : ""}>
        {label.slice(0, length)}
      </span>
    </div>
  );
}
