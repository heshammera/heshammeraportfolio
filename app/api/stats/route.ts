import { db, visible, cloud } from "../../store";
export async function POST(req: Request) {
  if (!cloud || Number(req.headers.get("content-length") || Infinity) > 512)
    return new Response(null, { status: 204 });
  const { event, path } = (await req.json().catch(() => null)) || {};
  if (
    !["visit", "live", "download", "whatsapp", "print"].includes(event) ||
    ![
      "home",
      "cv",
      "projects",
      ...(await visible()).projects.map((p) => p.slug),
    ].includes(path)
  )
    return new Response(null, { status: 400 });
  const sql = await db();
  await sql`with daily as (insert into hm_daily(day,event) values((now() at time zone 'Africa/Cairo')::date,${event}) on conflict(day,event) do update set amount=hm_daily.amount+1) insert into hm_events(event,path) values(${event},${path}) on conflict(event,path) do update set amount=hm_events.amount+1`;
  return new Response(null, { status: 204 });
}
