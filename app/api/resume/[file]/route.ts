import { db, cloud } from "../../../store";
import { z } from "zod";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const [id, ext, ...extra] = (await params).file.split(".");
  const missing = () => new Response(null, { status: 404 });
  if (
    !cloud ||
    extra.length ||
    !z.uuid().safeParse(id).success ||
    !["docx", "pdf"].includes(ext)
  )
    return missing();
  const sql = await db();
  const [row] =
    await sql`select bytes from hm_resumes where id=${id} and ext=${ext}`;
  if (!row) return missing();
  return new Response(new Uint8Array(row.bytes), {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition":
        'attachment; filename="Hesham-Mera-CV.' + ext + '"',
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
    },
  });
}
