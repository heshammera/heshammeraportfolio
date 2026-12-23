import { copy, categories, type Site } from "../model";
type Profile = Site["profile"];
type Media = "portrait" | "shareImage" | "cvPath";
const lists = [
  [
    "process",
    "طريقة العمل",
    "العنوان بالإنجليزية",
    "العنوان بالعربية",
    "الوصف بالإنجليزية",
    "الوصف بالعربية",
  ],
  [
    "faq",
    "الأسئلة الشائعة",
    "السؤال بالإنجليزية",
    "السؤال بالعربية",
    "الإجابة بالإنجليزية",
    "الإجابة بالعربية",
  ],
  [
    "experience",
    "الخبرات",
    "الفترة",
    "الجهة",
    "الدور بالإنجليزية",
    "الدور بالعربية",
  ],
  [
    "skills",
    "المهارات",
    "الإنجليزية",
    "العربية",
    "الأدوات بفواصل إنجليزية",
    "التصنيف",
  ],
  ["services", "الخدمات", "الإنجليزية", "العربية", "التصنيف"],
  [
    "qualifications",
    "التعليم واللغات والتفرغ",
    "الإنجليزية",
    "العربية",
    "الوصف بالإنجليزية",
    "الوصف بالعربية",
  ],
  ["clientWork", "مشاريع العملاء", "الإنجليزية", "العربية"],
  ["socials", "روابط التواصل", "الاسم", "الرابط"],
  ["certificates", "الشهادات", "الاسم", "الرابط"],
  ["testimonials", "آراء العملاء", "الإنجليزية", "العربية", "الاسم"],
  [
    "articles",
    "المقالات",
    "الإنجليزية",
    "العربية",
    "المحتوى بالإنجليزية",
    "المحتوى بالعربية",
  ],
] as const;
export default function ProfileForm({
  p,
  change,
  upload,
}: {
  p: Profile;
  change: (patch: Partial<Profile>) => void;
  upload?: (key: Media, file: File) => void;
}) {
  return (
    <div className="profile-form">
      <h2>الملف الشخصي</h2>
      <div className="fields">
        {(
          [
            ["email", "البريد"],
            ["phone", "واتساب برمز الدولة دون +"],
            ["second", "الهاتف الثاني"],
          ] as const
        ).map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              dir="ltr"
              value={p[key]}
              onChange={(e) => change({ [key]: e.target.value })}
            />
          </label>
        ))}
      </div>
      {(
        [
          ["headline", "المسمى المهني في المقدمة"],
          ["intro", "مقدمة الصفحة"],
          ["about", "نبذة عني"],
          ["seoTitle", "عنوان الرئيسية لمحركات البحث"],
          ["seoDescription", "وصف الرئيسية لمحركات البحث"],
        ] as const
      ).map(([key, title]) => (
        <div className="fields" key={key}>
          {["الإنجليزية", "العربية"].map((lang, i) => (
            <label key={lang}>
              {title} · {lang}
              <textarea
                dir={i ? "rtl" : "ltr"}
                rows={key === "about" ? 6 : 3}
                value={
                  (p[key] ?? (key === "headline" ? copy.headline : []))[i] || ""
                }
                onChange={(e) => {
                  const pair = [
                    ...(p[key] ??
                      (key === "headline" ? copy.headline : ["", ""])),
                  ];
                  pair[i] = e.target.value;
                  change({ [key]: pair.some(Boolean) ? pair : undefined });
                }}
              />
            </label>
          ))}
        </div>
      ))}
      <label>
        سنوات الخبرة في الرئيسية
        <input
          dir="ltr"
          maxLength={3}
          value={p.years ?? "15"}
          onChange={(e) => change({ years: e.target.value })}
        />
      </label>
      <h3>الصور والسيرة الذاتية</h3>
      <p>
        الملفات المرفوعة عامة لمن لديه الرابط. الحد ٤ ملايين بايت للملف. احفظ
        التعديلات لعرضها على الموقع.
      </p>
      <div className="fields">
        {(
          [
            ["portrait", "الصورة الشخصية"],
            ["shareImage", "صورة المشاركة"],
            ["cvPath", "السيرة الذاتية"],
          ] as const
        ).map(([key, title]) => (
          <div key={key} className="tile">
            {key === "cvPath" ? (
              <a
                className="detail"
                download
                href={p.cvPath || "/Hesham-Mera-Graphic-Designer-CV.docx"}
              >
                تنزيل النسخة المختارة
              </a>
            ) : (
              <img
                alt={title}
                src={
                  p[key] ||
                  (key === "portrait"
                    ? "/generated/portrait-0.webp"
                    : "/share.jpg")
                }
              />
            )}
            {upload && (
              <label>
                {title}
                <input
                  type="file"
                  accept={
                    key === "cvPath"
                      ? ".pdf,.docx"
                      : "image/png,image/jpeg,image/webp"
                  }
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) upload(key, file);
                    e.target.value = "";
                  }}
                />
              </label>
            )}
            {p[key] && (
              <button onClick={() => change({ [key]: undefined })}>
                العودة للأصل
              </button>
            )}
          </div>
        ))}
      </div>
      {lists.map(([key, title, ...fields]) => {
        const rows: string[][] =
          p[key] ?? (key === "process" || key === "faq" ? copy[key] : []);
        function set(next: string[][]) {
          change({ [key]: next });
        }
        return (
          <details key={key}>
            <summary>
              {title} ({rows.length})
            </summary>
            {rows.map((row, i) => (
              <div key={i} className="tile">
                <div className="fields">
                  {fields.map((label, j) => {
                    function update(value: string) {
                      set(
                        rows.map((r, k) =>
                          k === i ? r.map((v, h) => (h === j ? value : v)) : r,
                        ),
                      );
                    }
                    return (
                      <label key={j}>
                        {label}
                        {label === "التصنيف" ? (
                          <select
                            value={row[j]}
                            onChange={(e) => update(e.target.value)}
                          >
                            <option value="">اختر</option>
                            {Object.entries(categories).map(([id, names]) => (
                              <option key={id} value={id}>
                                {names[1]}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <textarea
                            dir="auto"
                            rows={row[j].length > 100 ? 5 : 2}
                            value={row[j]}
                            onChange={(e) => update(e.target.value)}
                          />
                        )}
                      </label>
                    );
                  })}
                </div>
                <button
                  disabled={!i}
                  onClick={() => {
                    const copy = rows.slice();
                    [copy[i], copy[i - 1]] = [copy[i - 1], copy[i]];
                    set(copy);
                  }}
                >
                  نقل لأعلى
                </button>
                <button
                  disabled={
                    rows.length === 1 &&
                    ["process", "faq", "services"].includes(key)
                  }
                  onClick={() =>
                    confirm("إزالة هذا الصف؟") &&
                    set(rows.filter((_, k) => i !== k))
                  }
                >
                  إزالة
                </button>
              </div>
            ))}
            <button onClick={() => set([...rows, fields.map(() => "")])}>
              إضافة صف
            </button>
          </details>
        );
      })}
      <label>
        العملاء · اسم في كل سطر
        <textarea
          value={p.clients.join("\n")}
          onChange={(e) =>
            change({
              clients: e.target.value ? e.target.value.split("\n") : [],
            })
          }
        />
      </label>
    </div>
  );
}
