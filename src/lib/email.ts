const PLUNK_URL = "https://next-api.useplunk.com/v1/send";

export async function sendEmail(opts: {
  to: string;
  subject: string;
  html: string;
}) {
  console.log("[sendEmail] called", { to: opts.to, subject: opts.subject });

  const apiKey = process.env.PLUNK_API_KEY;
  if (!apiKey) {
    console.warn("[sendEmail] PLUNK_API_KEY not set — skipping email to", opts.to);
    return;
  }

  const from = process.env.PLUNK_FROM_EMAIL ?? "noreply@teamdock.co";
  console.log("[sendEmail] attempting Plunk send", { to: opts.to, from });

  const payload = { to: opts.to, subject: opts.subject, body: opts.html, from, subscribed: true };
  let res: Response;
  try {
    res = await fetch(PLUNK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.error("[sendEmail] fetch threw", err);
    return;
  }

  const status = res.status;
  const text = await res.text().catch(() => "unknown");
  console.log("[sendEmail] Plunk response", { status, body: text.slice(0, 500) });

  if (!res.ok) {
    console.error(`[sendEmail] Plunk send failed (${status}): ${text.slice(0, 300)}`);
    return;
  }

  console.log(`[sendEmail] success — ${opts.to} from ${from}`);
}
