import test from "node:test";
import assert from "node:assert/strict";
import { notify, telegramReady } from "../app/alerts.ts";
test("Missing Telegram settings skip delivery", async () => {
  delete process.env.TELEGRAM_BOT_TOKEN;
  let calls = 0;
  assert.equal(
    await notify("abc", () => {
      calls++;
    }),
    false,
  );
  assert.equal(calls, 0);
});
test("Notifications carry only the reference and admin link, and failures are isolated", async () => {
  process.env.TELEGRAM_CHAT_ID = "123";
  process.env.TELEGRAM_BOT_TOKEN = "123:mock";
  assert(telegramReady());
  let message;
  assert(
    await notify("1234abcd-ignored", async (_, options) => {
      message = JSON.parse(options.body);
      return Response.json({ ok: true });
    }),
  );
  assert.equal(
    message.text,
    "طلب مشروع جديد · 1234ABCD\nhttps://hesham-mera-portfolio.vercel.app/admin",
  );
  assert.equal(
    await notify(undefined, async () => Response.json({ ok: false })),
    false,
  );
  assert.equal(
    await notify(undefined, async () => {
      throw Error();
    }),
    false,
  );
});
