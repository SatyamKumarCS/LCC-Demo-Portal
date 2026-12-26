"use server";

import { site } from "@/content/site";
import { concernTopics } from "@/content/support";
import { sendEmail } from "@/lib/email";

export type SupportState = { status: "idle" | "sent" | "error"; message?: string; errors?: Partial<Record<"topic" | "text" | "name" | "email", string>> };

// Sends a concern or a question about the site. What the student wrote is never logged.
export async function sendSupport(_prev: SupportState, form: FormData): Promise<SupportState> {
  if (!site.studentPreview) return { status: "error", message: "This isn’t open yet." };
  const read = (key: string) => String(form.get(key) ?? "").trim();
  const line = (key: string) => read(key).replace(/\s+/g, " ").slice(0, 200);
  const concern = form.get("kind") === "concern";
  const unnamed = concern && form.get("unnamed") === "on";
  const topic = line("topic"), company = line("company"), name = line("name"), email = line("email"), text = read("text");

  const errors: SupportState["errors"] = {};
  if (concern && !concernTopics.includes(topic)) errors.topic = "Choose what this is about.";
  if (text.length < 10) errors.text = "Write a sentence or two about it.";
  if (text.length > 5000) errors.text = "Keep this under 5,000 characters.";
  if (!unnamed && !name) errors.name = "Enter your name.";
  if (!unnamed && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter a valid email address.";
  if (Object.keys(errors).length) return { status: "error", message: "Not sent yet. Check the marked fields.", errors };

  // The browser leaves the name and email out too. This makes sure of it.
  const from = unnamed ? "The student chose not to share their name." : `Name: ${name}\nEmail: ${email}`;
  const result = await sendEmail({
    to: concern ? process.env.CONCERN_TO : process.env.HELP_TO,
    replyTo: unnamed ? undefined : email,
    subject: concern ? `Student concern: ${topic}` : "Student needs help with the LCC site",
    text: `${from}${concern ? `\nAbout: ${topic}${company ? `\nCompany: ${company}` : ""}` : ""}\n\n${text}`,
  });
  if (result === "sent") return { status: "sent" };
  return { status: "error", message: result === "off" ? "Not sent. This form isn’t connected to an inbox yet, so nobody has received it." : "Not sent. Please try again in a few minutes. What you wrote is still here." };
}
