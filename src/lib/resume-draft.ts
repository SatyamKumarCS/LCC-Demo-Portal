import { safeLink } from "@/lib/safe-link";
import { createSaved } from "@/lib/saved";

// The resume a student writes in the builder. Saved in this browser until real accounts exist.
export type Entry = Record<string, string>;
export type Draft = Record<string, Entry[]>;
export type Field = {
  key: string;
  label: string;
  kind?: "rich" | "month" | "select" | "chips" | "tags" | "check"; // a text box when left out
  options?: string[];
  required?: boolean;
  half?: boolean; // shares its row with the next field
  placeholder?: string;
  type?: string;
  complete?: string;
  when?: (entry: Entry) => boolean;
};
export type Section = {
  key: string;
  title: string;
  fields: Field[];
  // For sections that hold several entries
  add?: string;
  empty?: string;
  card?: (entry: Entry) => { title?: string; text: string };
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// "2024-08" becomes "Aug 2024", or "August 2024" in full
export const month = (value = "", full = false) => {
  const [year, m] = value.split("-");
  const name = MONTHS[Number(m) - 1];
  return name ? `${full ? name : name.slice(0, 3)} ${year}` : year; // imported schooling has only a year
};
export const span = (e: Entry, full = false) =>
  [month(e.start, full), e.current ? "Present" : month(e.end, full)].filter(Boolean).filter((v, i, all) => all.indexOf(v) === i).join(full ? " - " : " – ");
export const years = (e: Entry) => [...new Set([e.start, e.end].filter(Boolean).map((v) => v.slice(0, 4)))].join("-");
const joined = (...parts: (string | undefined)[]) => parts.map((p) => p?.trim()).filter(Boolean).join(" · ");

const college = (e: Entry) => !e.type?.startsWith("Class");
export const course = (e: Entry) => (college(e) ? [e.degree?.trim(), e.field?.trim() && `(${e.field.trim()})`].filter(Boolean).join(" ") || e.type || "" : e.type === "Class XII" ? "Intermediate (Class XII)" : "Matriculation (Class X)");
const dates = (check?: string): Field[] => [
  { key: "start", label: "Start date", kind: "month", required: true, half: true },
  { key: "end", label: "End date", kind: "month", required: !check, half: true },
  ...(check ? [{ key: "current", label: check, kind: "check" } as Field] : []),
];

export const SECTIONS: Section[] = [
  { key: "basics", title: "Personal details", fields: [
    { key: "first", label: "First name", half: true, complete: "given-name" },
    { key: "last", label: "Last name", half: true, complete: "family-name" },
    { key: "email", label: "Email", type: "email", complete: "email" },
    { key: "phone", label: "Phone", type: "tel", half: true, complete: "tel" },
    { key: "place", label: "Location", half: true, placeholder: "City, State" },
  ] },
  { key: "summary", title: "Professional summary", fields: [
    { key: "text", label: "Professional summary", kind: "rich", placeholder: "Who you are and what you want to build, in two or three lines." },
  ] },
  {
    key: "links", title: "Social links", add: "Add link", empty: "Add your LinkedIn, GitHub and other profiles.",
    card: (e) => ({ title: e.label, text: (e.url ?? "").replace(/^https?:\/\//, "") }),
    fields: [
      { key: "label", label: "Profile", kind: "select", required: true, options: ["LinkedIn", "GitHub", "LeetCode", "Codeforces", "CodeChef", "Kaggle", "Personal Portfolio"] },
      { key: "url", label: "Link", required: true, type: "url", placeholder: "github.com/you" },
    ],
  },
  {
    key: "education", title: "Education", add: "Add education", empty: "Add your degree and school results.",
    card: (e) => ({ title: e.place, text: joined(course(e), years(e)) }),
    fields: [
      { key: "type", label: "Education type", kind: "select", required: true, options: ["Graduation", "Post graduation", "Diploma", "Class XII", "Class X"] },
      { key: "place", label: "Institute", required: true },
      { key: "degree", label: "Degree", required: true, placeholder: "Bachelor of Technology", when: college },
      { key: "field", label: "Field of study", placeholder: "Artificial Intelligence", when: college },
      ...dates(),
      { key: "score", label: "Grade", half: true, placeholder: "8.5" },
      { key: "outOf", label: "Out of", half: true, placeholder: "10" },
    ],
  },
  {
    key: "work", title: "Work Experience", add: "Add experience", empty: "Add your internships and jobs.",
    card: (e) => ({ title: e.role, text: joined(e.company, span(e)) }),
    fields: [
      { key: "type", label: "Type of experience", kind: "select", required: true, options: ["Internship", "Full-time", "Part-time", "Freelance"] },
      { key: "role", label: "Designation", required: true },
      { key: "company", label: "Company name", required: true },
      { key: "place", label: "Location", placeholder: "Remote, or a city" },
      ...dates("I currently work here"),
      { key: "points", label: "Description", kind: "rich", required: true, placeholder: "What you built, and what changed because of it." },
    ],
  },
  {
    key: "projects", title: "Projects", add: "Add project", empty: "Add the projects you are proud of.",
    card: (e) => ({ title: e.name, text: joined(e.company, span(e)) }),
    fields: [
      { key: "name", label: "Title", required: true },
      { key: "company", label: "Company", placeholder: "Personal" },
      { key: "url", label: "Code URL", required: true, type: "url", placeholder: "github.com/you/project" },
      { key: "demo", label: "Hosted URL", type: "url", placeholder: "project.vercel.app" },
      ...dates("I am currently working on this project"),
      { key: "category", label: "Category", kind: "chips", required: true, options: ["AI/ML", "Core", "Dev", "Robotics"] },
      { key: "points", label: "Description", kind: "rich", placeholder: "What it does, how you built it, and the result." },
    ],
  },
  {
    key: "publications", title: "Publications", add: "Add publication", empty: "Add papers and articles you have published.",
    card: (e) => ({ title: e.name, text: joined(e.issuer, month(e.start)) }),
    fields: [
      { key: "name", label: "Title", required: true },
      { key: "issuer", label: "Published in", required: true },
      { key: "start", label: "Publication date", kind: "month", required: true },
      { key: "url", label: "Publication link", type: "url" },
      { key: "points", label: "Description", kind: "rich" },
    ],
  },
  {
    key: "certificates", title: "Certificates", add: "Add certificate", empty: "Add certificates and hackathon results.",
    card: (e) => ({ title: e.name, text: joined(e.issuer, month(e.start)) }),
    fields: [
      { key: "name", label: "Certificate title", required: true },
      { key: "issuer", label: "Organisation name", required: true },
      { key: "start", label: "Issue date", kind: "month", required: true, half: true },
      { key: "end", label: "Expiry date", kind: "month", half: true },
      { key: "url", label: "Certification link", type: "url" },
      { key: "points", label: "Description", kind: "rich" },
    ],
  },
  {
    key: "skills", title: "Skills", add: "Add skill group", empty: "Group your skills, such as Languages or Databases.",
    fields: [
      { key: "group", label: "Group name", placeholder: "Languages" },
      { key: "items", label: "Skills", kind: "tags", placeholder: "Type a skill and press Enter" },
    ],
  },
  { key: "coursework", title: "Relevant Coursework", fields: [
    { key: "text", label: "Courses you have studied", kind: "rich", placeholder: "Data Structures, Operating Systems, and others that suit the role." },
  ] },
  { key: "achievements", title: "Achievements", fields: [
    { key: "points", label: "Awards and recognition", kind: "rich", placeholder: "Contest ranks, hackathon wins, open source work." },
  ] },
  { key: "extra", title: "Extra curricular", fields: [
    { key: "points", label: "Activities and positions of responsibility", kind: "rich", placeholder: "Clubs, sports, volunteering." },
  ] },
];

// What still needs fixing in an entry, in words
export function problems(section: Section, e: Entry): string | null {
  const missing = section.fields.filter((f) => f.required && (!f.when || f.when(e)) && !(f.key === "end" && e.current) && !e[f.key]?.trim());
  if (missing.length) return `Missing: ${missing.map((f) => f.label.toLowerCase().replace("url", "URL")).join(", ")}`;
  if (e.start && e.end && !e.current && e.end < e.start) return "The end date is before the start date";
  const link = section.fields.find((f) => f.type === "url" && e[f.key]?.trim() && !safeLink(e[f.key]));
  return link ? `${link.label} is not a web link` : null;
}

// A student can keep several resumes, such as one for each kind of role.
// An empty name means "Asha_Rao_Resume", and an empty order means the usual one.
// `job` is the job description it is checked against. A locked resume can't be edited until it is unlocked.
export type Resume = { id: string; name: string; draft: Draft; order: string[]; job?: string; locked?: { at: number; score: number } };
type Shelf = { list: Resume[]; current: string; main: string };

const FIRST: Resume = { id: "first", name: "", draft: {}, order: [] };
const shelf = createSaved<Shelf>("lcc-resumes", { list: [FIRST], current: "first", main: "first" }, () => {
  // There used to be only one resume
  const draft = localStorage.getItem("lcc-resume-draft");
  if (!draft) return null;
  const order = localStorage.getItem("lcc-resume-order");
  return { list: [{ ...FIRST, draft: JSON.parse(draft), order: order ? JSON.parse(order) : [] }], current: "first", main: "first" };
});
const save = (next: Shelf) => {
  shelf.write(next);
  try { ["lcc-resume-draft", "lcc-resume-order"].forEach((key) => localStorage.removeItem(key)); } catch {}
};
const open = (s: Shelf) => s.list.find((r) => r.id === s.current) ?? s.list[0];
const change = (id: string, edit: (r: Resume) => Partial<Resume>) => {
  const s = shelf.read();
  save({ ...s, list: s.list.map((r) => (r.id === id ? { ...r, ...edit(r) } : r)) });
};

// Edits to what the resume says. These do nothing while it is locked.
const edit = (id: string, by: (r: Resume) => Partial<Resume>) => change(id, (r) => (r.locked ? {} : by(r)));

export const useResumes = () => {
  const s = shelf.use();
  return { list: s.list, current: open(s), main: s.main };
};
export const useMainResume = () => {
  const s = shelf.use();
  return s.list.find((r) => r.id === s.main) ?? s.list[0];
};
// Which side of the builder is showing. Wide screens show the editor next to the preview or the score.
export const resumeSide = createSaved<"edit" | "preview" | "ats">("lcc-resume-side", "edit");
export const useDraft = () => open(shelf.use()).draft;
export const clearResumeDrafts = () => save({ list: [FIRST], current: "first", main: "first" });
export const hasDraft = () => shelf.read().list.some((r) => Object.values(r.draft).some((entries) => entries.some(isFilled)));

export const resumeTitle = (r: Resume, student: string) =>
  r.name || [...(fullName(personal(r.draft, student)) || "My").split(/\s+/), "Resume"].join("_");
export const openResume = (id: string) => save({ ...shelf.read(), current: id });
export const makeMain = (id: string) => save({ ...shelf.read(), main: id });
export const renameResume = (id: string, name: string) => change(id, () => ({ name }));
// Allowed on a locked resume, since it doesn’t change what the resume says
export const setJob = (id: string, job: string) => change(id, () => ({ job }));
export const lockResume = (id: string, score: number) => change(id, () => ({ locked: { at: Date.now(), score } }));
export const unlockResume = (id: string) => change(id, () => ({ locked: undefined }));
export function addResume(name: string, copyAll: boolean) {
  const s = shelf.read();
  const from = open(s);
  // Contact details and links are the same on every resume, so they always come along
  const draft = copyAll ? from.draft : Object.fromEntries(Object.entries(from.draft).filter(([key]) => HEADER.includes(key)));
  const id = crypto.randomUUID();
  save({ ...s, list: [...s.list, { id, name, draft, order: copyAll ? from.order : [] }], current: id });
}
export function removeResume(id: string) {
  const s = shelf.read();
  const at = s.list.findIndex((r) => r.id === id);
  if (at < 0 || s.list.length < 2) return null;
  const list = s.list.filter((r) => r.id !== id);
  const main = s.main === id ? list[0].id : s.main;
  save({ list, main, current: s.current === id ? main : s.current });
  return () => {
    const now = shelf.read();
    save({ ...now, list: now.list.toSpliced(at, 0, s.list[at]), main: s.main === id ? id : now.main });
  };
}

// The order sections print in. Personal details and links are the resume's header, so they stay on top.
export const HEADER = ["basics", "links"];
const MOVABLE = SECTIONS.map((s) => s.key).filter((key) => !HEADER.includes(key));
export const useOrder = () => {
  const chosen = open(shelf.use()).order.filter((key) => MOVABLE.includes(key));
  return chosen.length ? [...chosen, ...MOVABLE.filter((key) => !chosen.includes(key))] : MOVABLE;
};
export const isUsualOrder = (order: string[]) => order.every((key, i) => key === MOVABLE[i]);
export const setOrder = (order: string[]) => edit(open(shelf.read()).id, () => ({ order }));
export const resetOrder = () => setOrder([]);
export const setEntries = (section: string, entries: Entry[]) => edit(open(shelf.read()).id, (r) => ({ draft: { ...r.draft, [section]: entries } }));
export function mergeDraft(id: string, found: Draft) {
  const before = shelf.read().list.find((r) => r.id === id)?.draft ?? {};
  const after = { ...before, ...found };
  edit(id, () => ({ draft: after }));
  return { after, undo: () => edit(id, () => ({ draft: before })) };
}
export const isFilled = (entry: Entry) => Object.values(entry).some((v) => v.trim());

// The personal details, with the login name filled in until the student types their own
export function personal(draft: Draft, name: string): Entry {
  const [first = "", ...rest] = name.trim().split(/\s+/);
  return { first, last: rest.join(" "), ...draft.basics?.[0] };
}
export const fullName = (e: Entry) => [e.first, e.last].map((n) => n?.trim()).filter(Boolean).join(" ");
