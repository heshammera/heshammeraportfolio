import { notify, telegramReady } from "../../alerts";
import { db, read, save, cloud } from "../../store";
import { schema, siteSchema } from "../../model";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
export const dynamic = "force-dynamic";
import { access, rotate } from "../../access";
import { z } from "zod";
const allowed = (r: Request) => access(r.headers.get("authorization"));
export async function PATCH(request: Request) {
  const auth = await allowed(request);
  if (!auth || !cloud) return fail(401);
  const input = await request.json().catch(() => null);
  const mode = new URL(request.url).searchParams;
  if (mode.has("telegram")) {
    if (input?.test !== true || !telegramReady()) return fail(422);
    return fail((await notify()) ? 204 : 502);
  }
  if (mode.has("inbox")) {
    const data = z
      .object({ id: z.uuid(), status: z.enum(["new", "progress", "done"]) })
      .safeParse(input);
    if (!data.success) return fail(422);
    const sql = await db();
    const rows =
      await sql`update hm_requests set status=${data.data.status} where id=${data.data.id} returning id`;
    return fail(rows.length ? 204 : 404);
  }
  if (
    typeof input?.next !== "string" ||
    !/^[!-~]{24,128}$/.test(input.next) ||
    input.next === process.env.PORTFOLIO_ADMIN_PASSWORD ||
    "Bearer " + input.next === request.headers.get("authorization")
  )
    return fail(422);
  return fail((await rotate(auth, input.next)) ? 204 : 409);
}
const fail = (status: number) => new Response(null, { status });
export async function GET(request: Request) {
  if (!(await allowed(request))) return fail(401);
  const sql = cloud ? await db() : null;
  const rev = new URL(request.url).searchParams.get("revision");
  if (rev !== null) {
    if (!sql || !z.uuid().safeParse(rev).success) return fail(400);
    const [row] = await sql`select body from hm_history where revision=${rev}`;
    return row
      ? Response.json(row, { headers: { "Cache-Control": "no-store" } })
      : fail(404);
  }
  const proposals = sql
    ? (await sql`select body from hm_project_drafts order by slug`).flatMap(
        ({ body }) => {
          const item = schema.safeParse(body);
          return item.success &&
            !item.data.published &&
            item.data.category === "systems"
            ? [item.data]
            : [];
        },
      )
    : [];
  const history = sql
    ? await sql`select revision,created from hm_history order by created desc limit 20`
    : [];
  const assets = sql
    ? await sql`select '/api/media/'||id||'.webp' as path from hm_images union all select '/api/resume/'||id||'.'||ext from hm_resumes union all select '/api/video/'||id||'.mp4' from hm_videos`
    : [];
  const daily = sql
    ? await sql`select day::text,event,amount from hm_daily where day>=(now() at time zone 'Africa/Cairo')::date-29 order by day`
    : [];
  const counts = sql
    ? await sql`select * from hm_events order by amount desc`
    : [];
  const requests = sql
    ? await sql`select * from hm_requests order by created desc limit 100`
    : [];
  return Response.json(
    {
      ...(await read()),
      counts,
      requests,
      cloud,
      daily,
      assets,
      history,
      proposals,
      telegram: cloud && telegramReady(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function PUT(request: Request) {
  if (!(await allowed(request))) return fail(401);
  const input = await request.json().catch(() => null);
  if (!input || typeof input.revision !== "string") return fail(400);
  const parsed = siteSchema.safeParse(input.body);
  if (!parsed.success)
    return Response.json(parsed.error.issues, { status: 422 });
  const revision = await save(parsed.data, input.revision);
  return revision ? Response.json({ revision }) : fail(409);
}
export async function POST(request: Request) {
  if (!(await allowed(request)) || !cloud) return fail(403);
  if (Number(request.headers.get("content-length") || Infinity) > 4000000)
    return fail(413);
  const id = randomUUID();
  const raw = Buffer.from(await request.arrayBuffer());
  if (raw.length > 4000000) return fail(413);
  if (new URL(request.url).searchParams.has("video")) {
    if (
      raw.length < 16 ||
      raw.toString("ascii", 4, 8) !== "ftyp" ||
      !raw.includes("moov") ||
      !raw.includes("mdat")
    )
      return fail(422);
    const sql = await db();
    await sql`insert into hm_videos(id,bytes) values(${id},${raw})`;
    return Response.json({ path: "/api/video/" + id + ".mp4" });
  }
  const ext = new URL(request.url).searchParams.get("resume");
  if (ext !== null) {
    const valid =
      ext === "pdf"
        ? raw.subarray(0, 5).toString() === "%PDF-"
        : ext === "docx" &&
          raw.subarray(0, 4).equals(Buffer.from([80, 75, 3, 4])) &&
          raw.includes("word/document.xml") &&
          raw.includes("[Content_Types].xml") &&
          !raw.includes("vbaProject.bin");
    if (!valid) return fail(422);
    const sql = await db();
    await sql`insert into hm_resumes(id,ext,bytes) values(${id},${ext},${raw})`;
    return Response.json({ path: "/api/resume/" + id + "." + ext });
  }
  const bytes = await sharp(raw, {
    limitInputPixels: 24000000,
  })
    .rotate()
    .resize({ width: 1680, withoutEnlargement: true })
    .webp({ quality: 85 })
    .toBuffer()
    .catch(() => null);
  if (!bytes) return fail(422);
  const sql = await db();
  await sql`insert into hm_images(id,bytes) values(${id},${bytes})`;
  return Response.json({ path: "/api/media/" + id + ".webp" });
}
export async function DELETE(request: Request) {
  if (!(await allowed(request)) || !cloud) return fail(403);
  const sql = await db();
  const { id } = await request.json();
  await sql`delete from hm_requests where id=${id}`;
  return fail(204);
}
