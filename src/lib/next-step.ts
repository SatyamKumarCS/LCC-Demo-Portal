import { roles } from "@/content/site";
import { useApplications } from "@/lib/applications";
import { checkResume } from "@/lib/ats";
import { usePrep } from "@/lib/prep";
import { isFilled, personal, useResumes } from "@/lib/resume-draft";
import { useStudentName } from "@/lib/student";

// What a first resume needs, in the order we suggest
const BASICS = [
  ["basics", "your contact details"], ["education", "your education"], ["projects", "a project"],
  ["skills", "your skills"], ["links", "your GitHub or LinkedIn"], ["summary", "a short summary"],
];
export const GOOD_SCORE = 80;

export type Step = { name: string; done: boolean; detail: string; title: string; action: string; href: string };

// The way to a first application. `text` is the hint in the header; `steps` fill the slots on the Overview.
export function useNextStep() {
  const { draft, job } = useResumes().current;
  const name = useStudentName();
  const prep = usePrep();
  const applied = Object.keys(useApplications()).length;
  const role = roles.find((r) => r.name === prep.role);
  const missing = BASICS.filter(([key]) => !draft[key]?.some(isFilled));
  const { score } = checkResume(draft, personal(draft, name), job);
  const skill = role?.skills.find((s) => !prep.done.includes(s));
  const practised = role ? role.skills.filter((s) => prep.done.includes(s)).length : 0;

  const steps: Step[] = [
    { name: "Fill in your resume", done: !missing.length, detail: `${BASICS.length - missing.length} of ${BASICS.length} parts`, title: `Add ${missing[0]?.[1]} to your resume`, action: "Open resume", href: "/students/resume" },
    { name: "Pick a role", done: !!role, detail: role?.name ?? "Six to choose from", title: "Pick a role to prepare for", action: "See the roles", href: "/students/preparation" },
    { name: "Practise its skills", done: !!role && !skill, detail: role ? `${practised} of ${role.skills.length} skills` : "After you pick a role", title: `Practise ${skill}`, action: "Go to preparation", href: "/students/preparation" },
    { name: `Score ${GOOD_SCORE} or more`, done: score >= GOOD_SCORE, detail: `${score} now`, title: "Raise your resume score", action: "See what to fix", href: "/students/resume" },
    { name: "Apply for a job", done: applied > 0, detail: applied ? `${applied} sent` : "None yet", title: "Apply for your first job", action: "See open jobs", href: "/students/jobs" },
  ];
  const text = missing.length ? `Next, add ${missing[0][1]} to your resume.`
    : !role ? "Your resume has the basics. Now pick a role to prepare for."
    : skill ? `Your resume has the basics. Next, practise ${skill}.`
    : "Your resume and skills are ready. Check the job board.";
  return { steps, next: steps.find((s) => !s.done), text };
}
