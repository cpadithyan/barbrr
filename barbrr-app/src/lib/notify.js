// Fires a WhatsApp notification via our own /api/notify serverless function,
// which talks to Gupshup server-side (keeps the API key off the client).
export async function notifyWhatsApp(phone, message) {
  try {
    await fetch("/api/notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, message }),
    });
  } catch (e) {
    // Notification failures shouldn't block the booking flow
    console.warn("WhatsApp notify failed", e);
  }
}
