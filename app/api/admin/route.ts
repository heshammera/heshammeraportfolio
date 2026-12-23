import { db, read, save, local, cloud } from "../../store";
import { siteSchema } from "../../model";
import { timingSafeEqual, randomUUID, createHash } from "node:crypto";
import sharp from "sharp";
export const dynamic = "force-dynamic";
const digest = (s: string) => createHash("sha256").update(s).digest();
function allowed(request: Request) {
  const secret = process.env.PORTFOLIO_ADMIN_PASSWORD;
  return (
    (local || cloud) &&
    secret &&
    secret.length >= 24 &&
    timingSafeEqual(
      digest(request.headers.get("authorization") || ""),
      digest("Bearer " + secret),
    )
  );
}
const fail = (status: number) => new Response(null, { status });
export async function GET(request: Request) {
  if (!allowed(request)) return fail(401);
  const sql = cloud ? await db() : null;
  const counts = sql
    ? await sql`select * from hm_events order by amount desc`
    : [];
  const requests = sql
    ? await sql`select * from hm_requests order by created desc limit 100`
    : [];
  return Response.json(
    { ...(await read()), counts, requests, cloud },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function PUT(request: Request) {
  if (!allowed(request)) return fail(401);
  const input = await request.json().catch(() => null);
  if (!input || typeof input.revision !== "string") return fail(400);
  const parsed = siteSchema.safeParse(input.body);
  if (!parsed.success)
    return Response.json(parsed.error.issues, { status: 422 });
  const revision = await save(parsed.data, input.revision);
  return revision ? Response.json({ revision }) : fail(409);
}
export async function POST(request: Request) {
  if (!allowed(request) || !cloud) return fail(403);
  if (Number(request.headers.get("content-length") || Infinity) > 4000000)
    return fail(413);
  const id = randomUUID();
  const raw = Buffer.from(await request.arrayBuffer());
  if (raw.length > 4000000) return fail(413);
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
  if (!allowed(request) || !cloud) return fail(403);
  const sql = await db();
  const { id } = await request.json();
  await sql`delete from hm_requests where id=${id}`;
  return fail(204);
}
