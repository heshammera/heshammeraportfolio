import test from "node:test";
import assert from "node:assert/strict";
import { notify, telegramReady, sendAlert } from "../app/alerts.ts";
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
test("Admin test separates bot, chat, permission and connectivity errors", async () => {
  process.env.TELEGRAM_CHAT_ID = "123";
  process.env.TELEGRAM_BOT_TOKEN = "123:mock";
  for (const [status, expected] of [
    [400, 404],
    [401, 424],
    [403, 403],
    [404, 424],
    [429, 429],
    [500, 502],
  ]) {
    assert.equal(
      await sendAlert(undefined, async () =>
        Response.json(
          { description: "Bad Request: chat not found" },
          { status },
        ),
      ),
      expected,
    );
  }
  assert.equal(
    await sendAlert(undefined, async () => {
      throw Error();
    }),
    504,
  );
});
