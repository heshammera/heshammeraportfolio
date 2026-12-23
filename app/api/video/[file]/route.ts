import { db, cloud } from "../../../store";
import { z } from "zod";
export async function GET(
  request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const file = (await params).file,
    id = file.slice(0, -4);
  if (!cloud || !file.endsWith(".mp4") || !z.uuid().safeParse(id).success)
    return new Response(null, { status: 404 });
  const sql = await db(),
    [row] = await sql`select bytes from hm_videos where id=${id}`;
  if (!row) return new Response(null, { status: 404 });
  const size = row.bytes.length,
    range = request.headers.get("range");
  const headers = new Headers({
    "Content-Type": "video/mp4",
    "Accept-Ranges": "bytes",
    "Cache-Control": "public,max-age=31536000,immutable",
    "Content-Security-Policy": "default-src 'none'",
  });
  let start = 0,
    end = size - 1;
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (m?.[1]) {
      start = Number(m[1]);
      if (m[2]) end = Math.min(end, Number(m[2]));
    } else if (m?.[2]) start = Math.max(0, size - Number(m[2]));
    else start = size;
    if (start > end)
      return new Response(null, {
        status: 416,
        headers: { "Content-Range": "bytes */" + size },
      });
    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  }
  headers.set("Content-Length", String(end - start + 1));
  return new Response(new Uint8Array(row.bytes.subarray(start, end + 1)), {
    headers,
    status: range ? 206 : 200,
  });
}
