import { Fragment, type ReactNode, type Ref } from "react";
import { Rich } from "@/components/portal/rich-view";
import { nstLogo } from "@/content/images";
import { course, fullName, isFilled, month, personal, span, years, type Draft, type Entry } from "@/lib/resume-draft";
import { safeLink } from "@/lib/safe-link";

function Anchor({ url, children }: { url?: string; children: ReactNode }) {
  const href = safeLink(url);
  return href ? <a href={href} target="_blank" rel="noreferrer">{children}</a> : null;
}

// "( GitHub ) ( Demo )" after a title
const Links = ({ code, demo }: { code?: string; demo?: string }) => (
  <>
    {safeLink(code) && <> ( <Anchor url={code}>{/github\.com/i.test(code!) ? "GitHub" : "Code"}</Anchor> )</>}
    {safeLink(demo) && <> ( <Anchor url={demo}>Demo</Anchor> )</>}
  </>
);
const grade = (e: Entry) => !e.score?.trim() ? "" : e.outOf?.trim() === "100" ? `${e.score.trim()}%` : e.outOf?.trim() ? `${e.score.trim()}/${e.outOf.trim()}` : e.score;

const Row = ({ left, right }: { left: ReactNode; right?: ReactNode }) => <div className="row"><span>{left}</span><span>{right}</span></div>;

// The A4 page itself. Styled by .resume-sheet in globals.css, in em units so it can shrink to fit.
export function ResumeSheet({ draft, name, order, ref }: { draft: Draft; name: string; order: string[]; ref?: Ref<HTMLDivElement> }) {
  const of = (key: string): Entry[] => (draft[key] ?? []).filter(isFilled);
  const basics = personal(draft, name);
  const contact = [["Phone", basics.phone], ["Email", basics.email], ["Location", basics.place]].filter(([, v]) => v?.trim());
  const links = of("links").filter((l) => safeLink(l.url));
  const [education, work, projects, publications, certificates, skills] =
    ["education", "work", "projects", "publications", "certificates", "skills"].map(of);
  const text = (key: string, field: string) => of(key)[0]?.[field]?.trim();
  const awards = (title: string, entries: Entry[]) => entries.length > 0 && (
    <section><h2>{title}</h2>{entries.map((e, i) => (
      <div key={i}>
        <Row left={<><strong>{e.name}</strong>{e.name && e.issuer && ", "}{e.issuer}{safeLink(e.url) && <> ( <Anchor url={e.url}>Link</Anchor> )</>}</>} right={month(e.start, true)} />
        <Rich text={e.points} />
      </div>
    ))}</section>
  );
  const jobs = (title: string, entries: Entry[]) => entries.length > 0 && (
    <section><h2>{title}</h2>{entries.map((e, i) => (
      <div key={i}><Row left={<strong>{e.role}</strong>} right={span(e, true)} /><Row left={e.company} right={e.place && <em>{e.place}</em>} /><Rich text={e.points} /></div>
    ))}</section>
  );
  const rich = (title: string, key: string, field: string) => text(key, field) && <section><h2>{title}</h2><Rich text={text(key, field)} /></section>;

  const parts: Record<string, ReactNode> = {
    summary: rich("Summary", "summary", "text"),
    education: education.length > 0 && (
      <section><h2>Education</h2><table>
        <thead><tr><th>Year</th><th>Degree/Exam</th><th>Institute</th><th>CGPA/Marks</th></tr></thead>
        <tbody>{education.map((e, i) => <tr key={i}><td>{years(e)}</td><td>{course(e)}</td><td>{e.place}</td><td>{grade(e)}</td></tr>)}</tbody>
      </table></section>
    ),
    work: <>{jobs("Internships", work.filter((e) => e.type === "Internship"))}{jobs("Work experience", work.filter((e) => e.type !== "Internship"))}</>,
    projects: projects.length > 0 && (
      <section><h2>Projects</h2>{projects.map((e, i) => (
        <div key={i}><Row left={<><strong>{e.name}</strong><Links code={e.url} demo={e.demo} /></>} right={month(e.current ? e.start : e.end || e.start, true)} /><Rich text={e.points} /></div>
      ))}</section>
    ),
    publications: awards("Publications", publications),
    certificates: awards("Certifications", certificates),
    skills: skills.length > 0 && (
      <section><h2>Skills</h2><ul>{skills.map((e, i) => <li key={i}>{e.group?.trim() && <strong>{e.group.trim()}: </strong>}{e.items}</li>)}</ul></section>
    ),
    coursework: rich("Relevant coursework", "coursework", "text"),
    achievements: rich("Achievements", "achievements", "points"),
    extra: rich("Extra curricular", "extra", "points"),
  };

  return (
    <div className="resume-sheet">
      <div ref={ref}>
        <div className="top">
          <div>
            <h1>{fullName(basics) || "Your name"}</h1>
            {contact.map(([label, value]) => <p key={label}><strong>{label}:</strong> {value}</p>)}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- printed from a plain frame */}
          <img src={nstLogo.src} alt="Newton School of Technology" />
        </div>
        {links.length > 0 && <p>{links.map((l, i) => <span key={i}>{i > 0 && " • "}<Anchor url={l.url}>{l.label?.trim() || l.url}</Anchor></span>)}</p>}
        {order.map((key) => <Fragment key={key}>{parts[key]}</Fragment>)}
      </div>
    </div>
  );
}
