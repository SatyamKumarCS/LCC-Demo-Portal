import type { Metadata } from "next";
import { StudentLogin } from "@/components/portal/student-login";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: `Student login | ${site.name}`,
  description: "Newton School of Technology students log in here to apply to companies.",
};

export default function Students() {
  return <StudentLogin />;
}
