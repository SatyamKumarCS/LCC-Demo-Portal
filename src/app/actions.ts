"use server";

import { formats } from "@/content/site";
import { sendEmail } from "@/lib/email";

export type EnquiryState = {
  status: "idle" | "sent" | "error";
  message?: string;
  errors?: Partial<Record<"company" | "name" | "email" | "hiring" | "details", string>>;
};

const HIRING = formats.map((f) => f.name);

export async function sendEnquiry(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  // Hidden field that only bots fill in.
  if (form.get("website")) return { status: "sent" };

  const read = (key: string) => String(form.get(key) ?? "").trim();
  const line = (key: string) => read(key).replace(/\s+/g, " ");
  const company = line("company");
  const name = line("name");
  const email = line("email");
  const hiring = line("hiring");
  const details = read("details");

  const errors: EnquiryState["errors"] = {};
  if (!company || company.length > 120) errors.company = "Enter your company name.";
  if (!name || name.length > 120) errors.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200)
    errors.email = "Enter a valid email address.";
  if (!HIRING.includes(hiring)) errors.hiring = "Choose a hiring format.";
  if (details.length > 3000) errors.details = "Keep this under 3,000 characters.";
  if (Object.keys(errors).length)
    return { status: "error", message: "Check the highlighted fields and try again.", errors };

  const result = await sendEmail({
    to: process.env.ENQUIRY_TO, replyTo: email, subject: `Hiring enquiry from ${company}`,
    text: `Company: ${company}\nName: ${name}\nEmail: ${email}\nHiring: ${hiring}\n\n${details || "No details given."}`,
  });
  if (result === "sent") return { status: "sent" };
  if (result === "off") {
    console.error("Enquiry not sent: set RESEND_API_KEY, ENQUIRY_TO and ENQUIRY_FROM.");
    return { status: "error", message: "Your enquiry was not sent because this form isn’t connected yet." };
  }
  return { status: "error", message: "Your enquiry was not sent. Please try again in a few minutes." };
}
