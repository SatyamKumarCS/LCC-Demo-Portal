import type { StaticImageData } from "next/image";

export type Alum = {
  name: string;
  company: string;
  role: string;
  branch?: string; // what they studied
  campus?: string;
  batch?: string; // "2023-2027"
  email?: string; // their alumni email. Add it only if they agreed to be contacted.
  linkedin?: string; // the full address of their profile
  photo?: StaticImageData;
};

// The alumni directory. The branch, campus, batch and company filters fill themselves from this list.
// While it is empty, the samples below show on your own computer only.
export const alumni: Alum[] = [];

// Made-up people, so the page can be tried on your own computer. The checks below keep them out
// of the live site's files. Their emails go nowhere, and LinkedIn opens its home page.
export const sampleAlumni: Alum[] = process.env.NODE_ENV !== "development" && process.env.STUDENT_DEMO !== "on" ? [] : ([
  ["One", "Contoso Pay", "Machine Learning Engineer", "AI and Machine Learning", "Rishihood University", "2021-2025"],
  ["Two", "Northwind Labs", "Full Stack Developer", "Computer Science", "Rishihood University", "2022-2026"],
  ["Three", "Tailspin Media", "Data Analyst", "Data Science", "Ajeenkya DY Patil University", "2022-2026"],
  ["Four", "Fabrikam Robotics", "Robotics Software Engineer", "Computer Science", "S-VYASA University", "2021-2025"],
  ["Five", "Contoso Pay", "Backend Engineer", "Computer Science", "Ajeenkya DY Patil University", "2020-2024"],
  ["Six", "Northwind Labs", "AI Engineer", "AI and Machine Learning", "St. Mary’s University", "2022-2026"],
].map(([n, company, role, branch, campus, batch]) => ({
  name: `Sample Alum ${n}`, company, role, branch, campus, batch, email: `sample.${n.toLowerCase()}@alumni.example.com`, linkedin: "https://www.linkedin.com/",
})));
