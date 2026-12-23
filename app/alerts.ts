export function telegramReady() {
  return (
    /^\d+:[A-Za-z0-9_-]+$/.test(process.env.TELEGRAM_BOT_TOKEN?.trim() || "") &&
    /^-?[1-9]\d*$/.test(process.env.TELEGRAM_CHAT_ID?.trim() || "")
  );
}
export async function notify(id?: string, send = fetch) {
  if (!telegramReady()) return false;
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
        signal: AbortSignal.timeout(3500),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: process.env.TELEGRAM_CHAT_ID!.trim(),
          text,
          link_preview_options: { is_disabled: true },
        }),
      },
    );
    return res.ok && (await res.json()).ok === true;
  } catch {
    return false;
  }
}
