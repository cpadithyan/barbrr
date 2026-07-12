// Vercel serverless function: POST /api/notify { phone, message }
// Keeps the Gupshup API key server-side only.
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { phone, message } = req.body || {};
  if (!phone || !message) {
    return res.status(400).json({ error: "phone and message are required" });
  }

  const apiKey = process.env.GUPSHUP_API_KEY;
  const source = process.env.GUPSHUP_SOURCE_NUMBER;
  const appName = process.env.GUPSHUP_APP_NAME;

  if (!apiKey || !source || !appName) {
    console.warn("Gupshup env vars missing — skipping WhatsApp send");
    return res.status(200).json({ skipped: true });
  }

  try {
    const params = new URLSearchParams({
      channel: "whatsapp",
      source,
      destination: phone,
      "src.name": appName,
      message: JSON.stringify({ type: "text", text: message }),
    });

    const r = await fetch("https://api.gupshup.io/wa/api/v1/msg", {
      method: "POST",
      headers: {
        apikey: apiKey,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    const data = await r.json();
    return res.status(200).json(data);
  } catch (e) {
    console.error("Gupshup send failed", e);
    return res.status(500).json({ error: "Failed to send WhatsApp message" });
  }
}
