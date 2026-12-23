import { cache } from "react";
import postgres from "postgres";
import { siteSchema, type Site } from "./model";
import projects from "../content/projects.json";
import profile from "../content/profile.json";
import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import { randomUUID } from "node:crypto";
export const local = process.env.LOCAL_EDITOR === "1" && !process.env.VERCEL;
export const cloud = !!process.env.DATABASE_URL;
const seed = siteSchema.parse({ profile, projects });
let connection: ReturnType<typeof postgres> | undefined;
let ready: Promise<void> | undefined;
export async function db() {
  if (!process.env.DATABASE_URL) throw Error("No database");
  const sql = (connection ??= postgres(process.env.DATABASE_URL, {
    prepare: false,
    connect_timeout: 6,
    idle_timeout: 10,
    max: 2,
  }));
  ready ??= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS hm_project_drafts(slug text PRIMARY KEY,body jsonb NOT NULL)`;
    await sql`CREATE TABLE IF NOT EXISTS hm_access(id integer PRIMARY KEY CHECK(id=1),tag text NOT NULL,salt text NOT NULL,verifier text NOT NULL)`;
    await sql`CREATE TABLE IF NOT EXISTS hm_history(revision uuid PRIMARY KEY,created timestamptz DEFAULT now(),body jsonb NOT NULL)`;
    await sql`CREATE TABLE IF NOT EXISTS hm_daily(day date,event text,amount bigint NOT NULL DEFAULT 1,PRIMARY KEY(day,event))`;
    await sql`CREATE TABLE IF NOT EXISTS hm_videos(id uuid PRIMARY KEY,bytes bytea NOT NULL)`;
    await sql`CREATE TABLE IF NOT EXISTS hm_content(id integer PRIMARY KEY CHECK(id=1),revision uuid NOT NULL,body jsonb NOT NULL)`;
    await sql`CREATE TABLE IF NOT EXISTS hm_events(event text,path text,amount bigint NOT NULL DEFAULT 1,PRIMARY KEY(event,path))`;
    await sql`CREATE TABLE IF NOT EXISTS hm_resumes(id uuid PRIMARY KEY,ext text NOT NULL,bytes bytea NOT NULL)`;
    await sql`CREATE TABLE IF NOT EXISTS hm_images(id uuid PRIMARY KEY,bytes bytea NOT NULL)`;
    await sql`CREATE TABLE IF NOT EXISTS hm_requests(id uuid PRIMARY KEY,created timestamptz DEFAULT now(),brief jsonb NOT NULL)`;
    const [column] =
      await sql`select 1 from pg_attribute where attrelid='hm_requests'::regclass and attname='status' and not attisdropped`;
    if (!column)
      await sql`ALTER TABLE hm_requests ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'new'`;
    await sql`CREATE INDEX IF NOT EXISTS hm_requests_created_idx ON hm_requests(created DESC)`;
  })().catch((e) => {
    ready = undefined;
    throw e;
  });
  await ready;
  return sql;
}
export async function read() {
  if (cloud) {
    const sql = await db();
    const [record] = await sql`select revision,body from hm_content where id=1`;
    if (record)
      return {
        revision: String(record.revision),
        body: siteSchema.parse(record.body),
      };
  } else if (local) {
    try {
      const record = JSON.parse(await readFile(".local/site.json", "utf8"));
      return {
        revision: String(record.revision),
        body: siteSchema.parse(record.body),
      };
    } catch (e: any) {
      if (e.code !== "ENOENT") throw e;
    }
  }
  return { revision: "initial", body: seed };
}
export const visible = cache(async () => {
  const { body } = await read();
  return { ...body, projects: body.projects.filter((p) => p.published) };
});
export async function save(body: Site, expected: string) {
  const record = { revision: randomUUID(), body };
  if (cloud) {
    const sql = await db();
    const ok = await sql.begin(async (tx) => {
      const [prior] =
        await tx`select revision,body from hm_content where id=1 for update`;
      if ((prior?.revision ?? "initial") !== expected) return false;
      const rows = prior
        ? await tx`update hm_content set revision=${record.revision},body=${tx.json(body)} where id=1 returning id`
        : await tx`insert into hm_content(id,revision,body) values(1,${record.revision},${tx.json(body)}) on conflict do nothing returning id`;
      if (!rows.length) return false;
      await tx`insert into hm_history(revision,body) values(${prior?.revision ?? randomUUID()},${tx.json(prior?.body ?? seed)})`;
      await tx`delete from hm_history where revision in (select revision from hm_history order by created desc offset 20)`;
      return true;
    });
    if (!ok) return null;
  } else if (local) {
    if ((await read()).revision !== expected) return null;
    await mkdir(".local", { recursive: true });
    const file = ".local/" + record.revision;
    await writeFile(file, JSON.stringify(record));
    await rename(file, ".local/site.json");
  } else return null;
  return record.revision;
}
