import type { Activity, Domain, Profile } from "@/lib/portal-types";

// SAMPLE milestones, contests and events, for the demo only. The five domain names and what each milestone
// covers are placeholders too. lib/portal-backend.ts is the only file that reads this, so it is
// the one place to change when the Newton portal can be connected.
export const sampleProfile: Profile = { batch: 2024, college: "Ajeenkya DY Patil University", unsure: ["batch", "college"] };

export const sampleDomains: Domain[] = [
  { key: "dsa", name: "DSA", short: "DSA", milestones: [
    { code: "M1", title: "Arrays, strings and hashing", covers: ["Two pointers", "Sliding window", "Hash maps"], done: 14, of: 18 },
    { code: "M2", title: "Recursion, stacks and queues", covers: ["Backtracking", "Monotonic stacks", "Queues"], done: 0, of: 20 },
    { code: "M3", title: "Trees and graphs", covers: ["Traversals", "Shortest paths", "Union find"], done: 0, of: 24 },
    { code: "M4", title: "Dynamic programming", covers: ["Knapsack", "Subsequences", "Grids"], done: 0, of: 24 },
  ] },
  { key: "web", name: "Web development", short: "Web", milestones: [
    { code: "M1", title: "HTML, CSS and JavaScript", covers: ["Layout", "The DOM", "Fetch"], done: 12, of: 12, completedOn: "2026-08-22" },
    { code: "M2", title: "React", covers: ["State", "Routing", "Forms"], done: 14, of: 14, completedOn: "2026-10-31" },
    { code: "M3", title: "APIs and databases", covers: ["REST", "Authentication", "SQL"], done: 6, of: 16 },
    { code: "M4", title: "Ship a full product", covers: ["Testing", "Deployment", "Monitoring"], done: 0, of: 10 },
  ] },
  { key: "ai", name: "AI and ML", short: "AI/ML", milestones: [
    { code: "M1", title: "Python and data", covers: ["NumPy", "Pandas", "Charts"], done: 10, of: 10, completedOn: "2026-09-19" },
    { code: "M2", title: "Core machine learning", covers: ["Regression", "Trees", "Evaluation"], done: 5, of: 14 },
    { code: "M3", title: "Deep learning", covers: ["Neural networks", "Vision", "Language"], done: 0, of: 14 },
    { code: "M4", title: "LLM applications", covers: ["Prompting", "RAG", "Agents"], done: 0, of: 12 },
  ] },
  { key: "cs", name: "CS fundamentals", short: "CS", milestones: [
    { code: "M1", title: "Operating systems", covers: ["Processes", "Memory", "Scheduling"], done: 12, of: 12, completedOn: "2026-11-14" },
    { code: "M2", title: "Databases", covers: ["Normal forms", "Indexes", "Transactions"], done: 9, of: 12 },
    { code: "M3", title: "Computer networks", covers: ["TCP", "HTTP", "DNS"], done: 0, of: 12 },
    { code: "M4", title: "System design basics", covers: ["Caching", "Queues", "Scaling"], done: 0, of: 10 },
  ] },
  { key: "aptitude", name: "Aptitude and communication", short: "Aptitude", milestones: [
    { code: "M1", title: "Numbers and logic", covers: ["Ratios", "Series", "Puzzles"], done: 15, of: 15, completedOn: "2026-10-10" },
    { code: "M2", title: "Data and verbal reasoning", covers: ["Tables", "Reading", "Grammar"], done: 4, of: 15 },
    { code: "M3", title: "Interview communication", covers: ["Introductions", "STAR answers", "Follow-ups"], done: 0, of: 8 },
    { code: "M4", title: "Mock interviews", covers: ["HR round", "Technical round", "Feedback"], done: 0, of: 6 },
  ] },
];

const ALL = [1, 2, 3, 4];
export const sampleActivities: Activity[] = [
  { id: "cs-m2", kind: "contest", domain: "cs", milestone: "M2", title: "CS Fundamentals Milestone M2 contest", about: "40 questions on databases.", where: "Online", starts: "2026-12-29T10:00+05:30", ends: "2026-12-29T11:00+05:30", registerBy: "2026-12-27T12:00+05:30", years: ALL },
  { id: "resume-review", kind: "placement", title: "Resume review day", about: "Ten minutes with a placement mentor. Bring one page.", where: "Placement office", starts: "2026-12-30T14:00+05:30", ends: "2026-12-30T17:00+05:30", registerBy: "2026-12-29T18:00+05:30", years: [2, 3, 4] },
  { id: "dsa-m1", kind: "contest", domain: "dsa", milestone: "M1", title: "DSA Milestone M1 contest", about: "Four problems on arrays, strings and hashing.", where: "Online", starts: "2027-01-04T10:00+05:30", ends: "2027-01-04T12:00+05:30", registerBy: "2027-01-03T18:00+05:30", years: ALL },
  { id: "mock-software", kind: "placement", title: "Mock interviews for software roles", about: "A 45-minute technical round, then feedback.", where: "Online", starts: "2027-01-06T15:00+05:30", ends: "2027-01-06T18:00+05:30", registerBy: "2027-01-05T18:00+05:30", years: [3, 4] },
  { id: "contoso-talk", kind: "placement", title: "Contoso Pay pre-placement talk", about: "The team, the role and the hiring rounds.", where: "Main auditorium", starts: "2027-01-07T17:00+05:30", ends: "2027-01-07T18:30+05:30", registerBy: "2027-01-07T12:00+05:30", years: [3, 4] },
  { id: "ask-a-senior", kind: "event", title: "First internship: ask a third-year", about: "Third-years answer questions about their first search.", where: "Seminar hall", starts: "2027-01-08T17:00+05:30", ends: "2027-01-08T18:00+05:30", registerBy: "2027-01-08T12:00+05:30", years: [1, 2] },
  { id: "web-m3", kind: "contest", domain: "web", milestone: "M3", title: "Web Development Milestone M3 contest", about: "Build and test one API in three hours.", where: "Online", starts: "2027-01-09T10:00+05:30", ends: "2027-01-09T13:00+05:30", registerBy: "2027-01-08T18:00+05:30", years: [2, 3, 4] },
  { id: "icpc-practice", kind: "event", title: "ICPC practice round", about: "Teams of three, five problems.", where: "Computer lab 2", starts: "2027-01-10T14:00+05:30", ends: "2027-01-10T17:00+05:30", registerBy: "2027-01-09T18:00+05:30", years: ALL },
  { id: "aptitude-m2", kind: "contest", domain: "aptitude", milestone: "M2", title: "Aptitude Milestone M2 contest", about: "30 questions in 45 minutes.", where: "Online", starts: "2027-01-13T10:00+05:30", ends: "2027-01-13T10:45+05:30", registerBy: "2027-01-12T18:00+05:30", years: ALL },
  { id: "gsoc-start", kind: "event", title: "Getting started with Summer of Code", about: "How to choose an organisation and make a first contribution.", where: "Online", starts: "2027-01-16T17:00+05:30", ends: "2027-01-16T18:00+05:30", registerBy: "2027-01-16T12:00+05:30", years: ALL },
];
