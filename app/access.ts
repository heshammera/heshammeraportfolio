import { cloud, db, local } from "./store";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
const digest = (s: string) => createHash("sha256").update(s).digest();
const derive = (value: string, salt: string) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(value, salt, 64, (err, key) => (err ? reject(err) : resolve(key))),
  );
export async function access(header: string | null) {
  const secret = process.env.PORTFOLIO_ADMIN_PASSWORD;
  if (
    !secret ||
    secret.length < 24 ||
    (!local && !cloud) ||
    !header?.startsWith("Bearer ") ||
    header.length > 520
  )
    return null;
  const input = header.slice(7);
  if (!input) return null;
  const tag = digest(secret).toString("hex");
  if (cloud) {
    const sql = await db();
    const [row] = await sql`select tag,salt,verifier from hm_access where id=1`;
    if (row?.tag === tag) {
      const valid = timingSafeEqual(
        await derive(input, row.salt),
        Buffer.from(row.verifier, "hex"),
      );
      return valid ? { tag, previous: String(row.verifier) } : null;
    }
    if (!timingSafeEqual(digest(input), digest(secret))) return null;
    return { tag, previous: row ? String(row.verifier) : null };
  }
  return timingSafeEqual(digest(input), digest(secret))
    ? { tag, previous: null }
    : null;
}
export async function rotate(
  auth: { tag: string; previous: string | null },
  next: string,
) {
  const salt = randomBytes(24).toString("hex"),
    verifier = (await derive(next, salt)).toString("hex"),
    sql = await db();
  const rows =
    await sql`insert into hm_access(id,tag,salt,verifier) values(1,${auth.tag},${salt},${verifier}) on conflict(id) do update set tag=excluded.tag,salt=excluded.salt,verifier=excluded.verifier where hm_access.verifier=${auth.previous} returning id`;
  return rows.length === 1;
}
