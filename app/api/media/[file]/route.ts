import { db, cloud } from "../../../store";
import { z } from "zod";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const id = (await params).file.replace(/\.webp$/, "");
  if (!cloud || !z.uuid().safeParse(id).success)
    return new Response(null, { status: 404 });
  const sql = await db(),
    [img] = await sql`select bytes from hm_images where id=${id}`;
  return img
    ? new Response(new Uint8Array(img.bytes), {
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "public,max-age=31536000,immutable",
        },
      })
    : new Response(null, { status: 404 });
}
