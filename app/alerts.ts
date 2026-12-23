export function telegramReady() {
  return (
    /^\d+:[A-Za-z0-9_-]+$/.test(process.env.TELEGRAM_BOT_TOKEN?.trim() || "") &&
    /^-?[1-9]\d*$/.test(process.env.TELEGRAM_CHAT_ID?.trim() || "")
  );
}
export async function notify(id?: string, send = fetch) {
  return (await sendAlert(id, send)) === 204;
}
export async function sendAlert(id?: string, send = fetch) {
  if (!telegramReady()) return 422;
  const text =
    (id
      ? "طلب مشروع جديد · " + id.slice(0, 8).toUpperCase()
      : "تم اختبار إشعارات الموقع بنجاح") +
    "\nhttps://hesham-mera-portfolio.vercel.app/admin";
  try {
    const res = await send(
      "https://api.telegram.org/bot" +
        process.env.TELEGRAM_BOT_TOKEN!.trim() +
        "/sendMessage",
      {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(id ? 3500 : 8500),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: process.env.TELEGRAM_CHAT_ID!.trim(),
          text,
          link_preview_options: { is_disabled: true },
        }),
      },
    );
    if (res.ok) return (await res.json()).ok === true ? 204 : 502;
    if (res.status === 401 || res.status === 404) return 424;
    if (res.status === 403) return 403;
    if (res.status === 429) return 429;
    if (res.status === 400) {
      const error = await res.json().catch(() => null);
      if (error?.description === "Bad Request: chat not found") return 404;
      return 400;
    }
    return 502;
  } catch {
    return 504;
  }
}
