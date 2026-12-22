"use client";
import { useState, useRef } from "react";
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
    [profile, write] = useState(""),
    [busy, lock] = useState(false);
  async function api(method: string, body?: BodyInit) {
    const res = await fetch("/api/admin", {
      method,
      body,
      headers: { Authorization: "Bearer " + key.current },
      cache: "no-store",
    });
    if (!res.ok)
      throw Error(
        res.status === 409
          ? "Newer edits found. Export your copy, then reload."
          : res.status === 401
            ? "Access denied."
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
        onSubmit={(e) => {
          e.preventDefault();
          key.current = String(new FormData(e.currentTarget).get("key"));
          run(async () => {
            const data: Payload = await (await api("GET")).json();
            load(data);
            edit(data.body);
            write(JSON.stringify(data.body.profile, null, 2));
          });
        }}
      >
        <label>
          Admin password
          <input
            type="password"
            name="key"
            required
            autoComplete="current-password"
          />
        </label>
        <button disabled={busy}>Sign in</button>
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
      profile: JSON.parse(profile),
    });
    if (!result.success)
      throw Error(
        result.error.issues
          .map((i) => i.path.join(".") + " " + i.message)
          .join(" · "),
      );
    return result.data;
  }
  return (
    <>
      <div className="row">
        <strong>
          {items.length} projects · {items.filter((p) => p.published).length}{" "}
          published · {payload.cloud ? "PostgreSQL" : "Local"}
        </strong>
        <button onClick={() => location.reload()}>Sign out</button>
      </div>
      <details>
        <summary>Activity & inbox ({payload.requests.length})</summary>
        {payload.counts.map((a) => (
          <p key={a.event + a.path}>
            {a.path} / {a.event} · {a.amount}
          </p>
        ))}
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
                confirm("Delete this request?") &&
                run(async () => {
                  await api("DELETE", JSON.stringify({ id: a.id }));
                  load({
                    ...payload,
                    requests: payload.requests.filter((v) => v !== a),
                  });
                })
              }
            >
              Delete request
            </button>
          </section>
        ))}
      </details>
      <details>
        <summary>Profile, contact, services, timeline & endorsements</summary>
        <textarea
          rows={20}
          value={profile}
          onChange={(e) => write(e.target.value)}
          aria-label="Profile JSON"
        />
      </details>
      <details open>
        <summary>Projects · drag to reorder</summary>
        {items.map((v, j) => (
          <button
            key={j}
            draggable
            onDragStart={(e) => e.dataTransfer.setData("text/plain", String(j))}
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
                  patch({ category: e.target.value as Project["category"] })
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
                onChange={(e) => patch({ images: e.target.value.split("\n") })}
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
                        const { path } = await (await api("POST", file)).json();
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
                    <button
                      type="button"
                      key={j}
                      title="Use as cover"
                      onClick={() => patch({ cover: url })}
                    >
                      <img src={url} alt={"Image " + (j + 1)} />
                    </button>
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
      <output>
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
              load({ ...payload, body, revision });
              say("Saved");
            })
          }
        >
          Save all changes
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
          Export JSON
        </button>
        {busy ? " Working…" : message}
      </output>
    </>
  );
}
