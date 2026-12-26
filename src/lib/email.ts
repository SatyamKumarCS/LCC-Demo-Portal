import "server-only";

type Mail = { to?: string; subject: string; text: string; replyTo?: string };

// Sends through Resend. "off" means the keys or inbox aren't set in .env.local yet.
export async function sendEmail({ to, subject, text, replyTo }: Mail): Promise<"sent" | "off" | "failed"> {
  const { RESEND_API_KEY, ENQUIRY_FROM } = process.env;
  if (!RESEND_API_KEY || !ENQUIRY_FROM || !to) return "off";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: ENQUIRY_FROM, to: [to], ...(replyTo && { reply_to: [replyTo] }), subject, text }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`Resend responded ${res.status}`);
    return "sent";
  } catch (error) {
    console.error("Email not sent:", error);
    return "failed";
  }
}
