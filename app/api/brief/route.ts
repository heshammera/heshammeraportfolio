import { db, cloud } from "../../store";
import { randomUUID } from "node:crypto";
import { z } from "zod";
export async function POST(req: Request) {
  if (
    !cloud ||
    req.headers.get("sec-fetch-site") !== "same-origin" ||
    Number(req.headers.get("content-length") || Infinity) > 9000
  )
    return new Response(null, { status: 403 });
  const parsed = z
    .object({
      name: z.string().trim().min(1).max(100),
      email: z.email().max(100),
      phone: z.string().max(100),
      budget: z.string().max(100),
      service: z.string().max(150),
      brief: z.string().trim().min(1).max(900),
    })
    .safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const sql = await db();
  const inserted =
    await sql`insert into hm_requests(id,brief) select ${randomUUID()},${sql.json(parsed.data)} where (select count(*) from hm_requests where created>now()-interval '1 hour')<40 returning id`;
  return new Response(null, { status: inserted.length ? 201 : 429 });
}
