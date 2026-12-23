import { notify } from "../../alerts";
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
      service: z.string().trim().min(1).max(150),
      brief: z.string().trim().min(1).max(900),
    })
    .safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const sql = await db();
  const result = await sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(7333101)`;
    const [duplicate] =
      await tx`select id from hm_requests where created > now()-interval '5 minutes' and brief=${tx.json(parsed.data)} limit 1`;
    if (duplicate) return { id: String(duplicate.id), fresh: false };
    const [row] =
      await tx`insert into hm_requests(id,brief) select ${randomUUID()},${tx.json(parsed.data)} where (select count(*) from hm_requests where created>now()-interval '1 hour')<40 returning id`;
    return row ? { id: String(row.id), fresh: true } : null;
  });
  if (!result) return new Response(null, { status: 429 });
  if (result.fresh) await notify(result.id);
  return Response.json(
    { reference: result.id.slice(0, 8).toUpperCase() },
    { status: result.fresh ? 201 : 200 },
  );
}
