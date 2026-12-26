import { isFilled, problems, SECTIONS, type Draft, type Entry } from "@/lib/resume-draft";
import { linesOf } from "@/lib/rich";
import { safeLink } from "@/lib/safe-link";

// Our own estimate of how well screening software will read a resume. There is no official ATS score.
// Everything here runs in the browser.
export type Check = { text: string; got: number; of: number; fix?: string; examples?: string[]; section?: string };
export type Report = { score: number; groups: { title: string; checks: Check[] }[]; job: { found: string[]; missing: string[] } | null };

const STRONG = new Set("built led wrote made won ran grew cut taught drove set began brought gave held kept rebuilt rewrote sped spoke shrank took oversaw forecast broke found overhauled spearheaded".split(" "));
const WEAK = new Set("worked helped used tried participated involved assisted tasked needed learned".split(" "));
const startsStrong = (line: string) => {
  const word = line.toLowerCase().match(/[a-z]+(?:-[a-z]+)*/)?.[0].split("-").at(-1) ?? "";
  return STRONG.has(word) || (word.length > 3 && word.endsWith("ed") && !WEAK.has(word));
};
const words = (line: string) => line.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

// Skills employers list, with other ways to write them after "|". A leading "=" means capitals must match,
// because the word is also ordinary English.
const SKILLS = `Python;Java;JavaScript|JS|ES6;TypeScript|TS;C++|CPP;C#|CSharp;=Go|=Golang|golang;=Rust;Kotlin;=Swift;PHP;Ruby;Scala;SQL;HTML|HTML5;CSS|CSS3;Bash|Shell scripting;MATLAB;Solidity;
=React|React.js|ReactJS;React Native;Next.js|NextJS;Angular;Vue|Vue.js;Svelte;Redux;Tailwind|Tailwind CSS|TailwindCSS;Bootstrap;Node.js|NodeJS|=Node;=Express|Express.js|ExpressJS;NestJS|Nest.js;Django;=Flask;FastAPI;Spring Boot|SpringBoot;Laravel;.NET|ASP.NET;Flutter;Android;iOS;
REST|REST API|REST APIs|RESTful;GraphQL;gRPC;WebSocket|WebSockets;Microservices|Microservice;JWT;OAuth|OAuth2;
PostgreSQL|Postgres;MySQL;MongoDB;Redis;SQLite;Firebase;Supabase;DynamoDB;Cassandra;Elasticsearch;Prisma;NoSQL;
AWS|Amazon Web Services;Azure;GCP|Google Cloud;Docker;Kubernetes|K8s;Terraform;Jenkins;GitHub Actions;CI/CD|CICD;Linux;Nginx;Git;Kafka;RabbitMQ;Serverless;Vercel;Prometheus;Grafana;
Machine Learning|=ML;Deep Learning|=DL;NLP|Natural Language Processing;Computer Vision;Generative AI|GenAI|Gen AI;LLM|LLMs|Large Language Models;RAG|Retrieval-Augmented Generation;LangChain;LangGraph;PyTorch;TensorFlow;Keras;scikit-learn|sklearn;Hugging Face|HuggingFace;OpenCV;MLOps;Prompt Engineering;XGBoost;
Pandas;NumPy;Matplotlib;Power BI|PowerBI;=Tableau;=Excel;Spark|PySpark|Apache Spark;Hadoop;Airflow;Snowflake;BigQuery;=Databricks;ETL;Data Analysis|Data Analytics;Data Visualization|Data Visualisation;Statistics;A/B Testing;
Data Structures|DSA;Algorithms;System Design;OOP|Object-Oriented Programming|Object Oriented Programming;Operating Systems;Computer Networks;DBMS;Distributed Systems;
Selenium;Cypress;Playwright;Jest;JUnit;Pytest;Unit Testing|Unit Tests;Postman;Jira;Figma;Agile;Scrum;UI/UX|UX Design;Product Management;User Research;Robotics;ROS;IoT;Embedded Systems;Arduino;Raspberry Pi;Blockchain;Cybersecurity|Cyber Security`
  .split(";").map((s) => s.trim().split("|")).filter((s) => s[0]);

const has = (text: string, names: string[]) => names.some((name) => {
  const exact = name.startsWith("=");
  const plain = name.replace(/^=/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "[\\s-]+");
  // Not the "js" in Node.js, and not "Go to our site" or "Excel in a team"
  const ordinary = exact ? `(?!\\s+(?:to|at|ahead|beyond|through|the|out|above|live|back|further|your|yourself|interest${name === "=Excel" ? "|in" : ""})\\b)` : "";
  return new RegExp(`(?<![\\p{L}\\p{N}_]|\\p{L}\\.)${plain}(?![\\p{L}\\p{N}_+#])${ordinary}`, exact ? "u" : "iu").test(text);
});

const part = (value: number, target: number, of: number) => Math.round(Math.min(1, Math.max(0, value / target)) * of);

// Everything a resume says, apart from contact details, dates and links
const textOf = (draft: Draft) => SECTIONS.filter((s) => s.key !== "basics").flatMap((s) => (draft[s.key] ?? []).filter(isFilled).flatMap((e) => s.fields
  .filter((f) => !["month", "check"].includes(f.kind ?? "") && f.type !== "url")
  .flatMap((f) => (f.kind === "rich" ? linesOf(e[f.key]).map((l) => l.text) : [e[f.key] ?? ""])))).join("\n");

// Which skills in a job description a resume shows. `named` are skills the job lists outright, so they
// count even when they aren't in the list above.
export function matchJob(draft: Draft, job: string, named: string[] = []): Report["job"] {
  const all = `${job}\n${named.join("\n")}`;
  const known = SKILLS.filter((s) => has(all, s));
  const wanted = [...known, ...named.filter((n) => !SKILLS.some((s) => has(n, s))).map((n) => [n])];
  if (!wanted.length) return null;
  const text = textOf(draft);
  const label = (s: string[]) => s[0].replace(/^=/, "");
  // Anyone who writes TypeScript knows JavaScript
  const shows = (s: string[]) => has(text, s) || (s[0] === "JavaScript" && has(text, ["TypeScript"]));
  const found = wanted.filter(shows).map(label);
  return { found, missing: wanted.map(label).filter((s) => !found.includes(s)) };
}

export function checkResume(draft: Draft, basics: Entry, job = ""): Report {
  const of = (key: string) => (draft[key] ?? []).filter(isFilled);
  const text = (key: string, field: string) => linesOf(of(key)[0]?.[field]).map((l) => l.text);
  const skills = of("skills").flatMap((e) => (e.items ?? "").split(",").map((s) => s.trim()).filter(Boolean));
  const bullets = ["work", "projects"].flatMap((key) => of(key).flatMap((e) => linesOf(e.points).map((l) => l.text)));
  const cards = SECTIONS.filter((s) => s.card);

  const length = words(textOf(draft));

  const work = of("work").length;
  const projects = of("projects").length;
  const yes = (ok: unknown, of: number, text: string, fix: string, section: string): Check => ({ text, of, got: ok ? of : 0, fix, section });
  const lines = (good: (line: string) => boolean, share: number, of: number, text: string, fix: string): Check => {
    // A few good points on a thin resume don't earn full marks
    const bad = bullets.filter((b) => !good(b));
    const got = bullets.length ? Math.round(Math.min(1, (bullets.length - bad.length) / bullets.length / share) * Math.min(1, bullets.length / 6) * of) : 0;
    return { text, of, got, fix: bullets.length && !bad.length ? "These are good. Add more points like them." : fix, section: work ? "work" : "projects", examples: got < of ? bad.slice(0, 2) : [] };
  };

  const dated = [...of("work"), ...of("projects"), ...of("education")];
  const undated = dated.filter((e) => !e.start || (e.end && !e.current && e.end < e.start)).length;
  const links = cards.flatMap((s) => s.fields.filter((f) => f.type === "url").flatMap((f) => of(s.key).filter((e) => e[f.key]?.trim()).map((e) => ({ ok: !!safeLink(e[f.key]), s: s.key }))));
  const unnamed = cards.filter((s) => s.key !== "links").flatMap((s) => of(s.key).filter((e) => problems(s, e) && !(s.card!(e).title ?? "").trim()).map(() => s.key));

  const groups: Report["groups"] = [
    { title: "Contact details", checks: [
      yes(basics.first?.trim() && basics.last?.trim(), 4, "Full name", "Add your first and last name.", "basics"),
      yes(/^\S+@\S+\.\S+$/.test(basics.email?.trim() ?? ""), 5, "Email address", "Add an email address recruiters can reply to.", "basics"),
      yes((basics.phone ?? "").replace(/\D/g, "").length >= 10, 5, "Phone number", "Add your phone number with the country code.", "basics"),
      yes(of("links").some((l) => /linkedin\.com|github\.com/i.test(safeLink(l.url) ?? "")), 4, "LinkedIn or GitHub link", "Add your LinkedIn or GitHub profile.", "links"),
    ] },
    { title: "Sections", checks: [
      yes(words(text("summary", "text").join(" ")) >= 12, 5, "Professional summary", "Write two or three lines about who you are and the role you want.", "summary"),
      yes(of("education").length, 6, "Education", "Add your degree.", "education"),
      { text: "Experience and projects", of: 10, got: part(work * 2 + projects, 3, 10), fix: "Add an internship, or at least three projects.", section: work ? "projects" : "work" },
      { text: skills.length >= 8 ? `${skills.length} skills` : `${skills.length} of 8 skills`, of: 9, got: part(skills.length, 8, 9), fix: "List at least eight skills you can talk about in an interview.", section: "skills" },
    ] },
    { title: "Writing", checks: [
      { text: `${bullets.length} ${bullets.length === 1 ? "point" : "points"} on your work and projects`, of: 9, got: part(bullets.length, 6, 9), fix: "Write at least six points across your work and projects.", section: work ? "work" : "projects" },
      lines(startsStrong, 0.8, 10, "An action word at the start of each point", "Start each point with what you did, such as Built, Designed or Reduced."),
      lines((b) => /\d/.test(b), 0.5, 10, "Results in numbers", "Give a real number in at least half your points: users, time saved, accuracy or team size."),
      lines((b) => words(b) >= 6 && words(b) <= 32, 0.9, 6, "Points of a readable length", "Keep each point between 6 and 32 words."),
      lines((b) => !/(^|\s)(I|I['’]m|my|me)(\s|$)/i.test(b), 1, 4, "No “I” or “my”", "Leave out “I” and “my”. Start with the action."),
    ] },
    { title: "Easy to read by software", checks: [
      { text: "Dates on every entry", of: 5, got: dated.length ? part(dated.length - undated, dated.length, 5) : 0, fix: "Add a start date to each job, project and course, and check that none ends before it starts.", section: ["work", "projects", "education"].find((k) => of(k).some((e) => !e.start || (e.end && !e.current && e.end < e.start))) ?? "work" },
      yes(length > 0 && links.every((l) => l.ok) && !unnamed.length, 4, "Working links and titled cards", "Fix the links or titles marked in your cards.", links.find((l) => !l.ok)?.s ?? unnamed[0] ?? "links"),
      { text: `${length} words`, of: 4, got: length > 900 ? 2 : part(length, 200, 4), fix: length > 900 ? "Shorten it. One page is enough for a student." : "Add more detail. Aim for at least 200 words.", section: "projects" },
    ] },
  ];

  const total = (list: Report["groups"]) => {
    const all = list.flatMap((g) => g.checks);
    return all.reduce((n, c) => n + c.got, 0) / all.reduce((n, c) => n + c.of, 0);
  };
  const base = total(groups);

  const match = matchJob(draft, job);
  if (!match) return { score: Math.round(base * 100), groups, job: null };
  // Matching the job counts for 40 of the 100 points
  return { score: Math.round(base * 60 + (match.found.length / (match.found.length + match.missing.length)) * 40), groups, job: match };
}
