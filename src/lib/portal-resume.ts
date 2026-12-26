import type { Draft, Entry } from "@/lib/resume-draft";
import type { RichNode } from "@/lib/rich";

// Turns the PDF made by the Newton School portal back into resume sections.
// Every portal resume uses one template, so headings, dates and bullets are found by where they sit on the page.
export type PdfText = { str: string; x: number; y: number; width: number; size: number; font: string };
export type PdfLink = { x1: number; x2: number; y1: number; y2: number; url: string };
export type PdfPage = { texts: PdfText[]; links: PdfLink[]; width: number };

type Piece = PdfText & { bold: boolean; italic: boolean; href?: string };
type Line = { pieces: Piece[]; bullet: boolean };

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const DATE = /^([A-Z][a-z]+ \d{4})(?:\s*[-–]\s*([A-Z][a-z]+ \d{4}|Present))?$/;
const HEADINGS: [RegExp, string][] = [
  [/summary|objective|about/i, "summary"], [/education/i, "education"], [/intern/i, "internships"], [/experience|employment/i, "work"],
  [/project/i, "projects"], [/publication/i, "publications"], [/certif/i, "certificates"], [/skill/i, "skills"], [/course/i, "coursework"],
  [/achieve|award/i, "achievements"], [/extra|curricular|responsib/i, "extra"],
];
const BULLET = /^[\u0000-\u001f\u0080-\u009f\u2022\uf000-\uf8ff]$/; // the template's bullet has no readable letter
const PROFILES = ["LinkedIn", "GitHub", "LeetCode", "Codeforces", "CodeChef", "Kaggle", "Personal Portfolio"];

const tidy = (text: string) => text.replace(/\(\s+/g, "(").replace(/\s+\)/g, ")").replace(/\s+/g, " ").trim();
const toMonth = (text: string) => {
  const [name, year] = text.split(" ");
  const at = MONTHS.indexOf(name.toLowerCase());
  return at < 0 ? "" : `${year}-${String(at + 1).padStart(2, "0")}`;
};
const readDate = (text: string): Entry => {
  const [, start, end] = text.match(DATE) ?? [];
  return { ...(start && { start: toMonth(start) }), ...(end === "Present" ? { current: "yes" } : end && { end: toMonth(end) }) };
};

// Joins pieces, adding a space wherever the page shows a gap
function join(pieces: Piece[]) {
  let text = "";
  pieces.forEach((p, i) => {
    const last = pieces[i - 1];
    if (last && p.x - (last.x + last.width) > p.size * 0.12 && !text.endsWith(" ")) text += " ";
    text += p.str;
  });
  return tidy(text);
}

// Cuts a piece where a link starts and ends. The link's box is matched to the words under it.
function cutLinks(piece: Piece, links: PdfLink[]): Piece[] {
  const step = piece.width / piece.str.length;
  const over = links.filter((l) => piece.y > l.y1 - 3 && piece.y < l.y2 && l.x1 < piece.x + piece.width - 1 && l.x2 > piece.x + 1);
  if (!over.length) return [piece];
  const words = [...piece.str.matchAll(/[^\s(),;]+/g)].map((m) => {
    const middle = piece.x + (m.index + m[0].length / 2) * step;
    return { from: m.index, to: m.index + m[0].length, url: over.find((l) => middle > l.x1 - 2 && middle < l.x2 + 2)?.url };
  });
  const cuts: { from: number; to: number; url: string }[] = [];
  for (const { from, to, url } of words) {
    if (!url) continue;
    const last = cuts.at(-1);
    if (last?.url === url && /^\s+$/.test(piece.str.slice(last.to, from))) last.to = to;
    else cuts.push({ from, to, url });
  }
  const parts: Piece[] = [];
  const part = (from: number, to: number, href?: string) => {
    if (to > from) parts.push({ ...piece, str: piece.str.slice(from, to), x: piece.x + from * step, width: (to - from) * step, href });
  };
  let at = 0;
  for (const c of cuts) { part(at, c.from); part(c.from, c.to, c.url); at = c.to; }
  part(at, piece.str.length);
  return parts;
}

function readLines(pages: PdfPage[]): Line[] {
  const texts = pages.flatMap((p) => p.texts.filter((t) => t.str.trim()));
  // The labels at the top and the headings show which font is bold. Places at the right of a job show which is italic.
  const boldFont = texts.find((t) => /^(Phone|Email):/.test(t.str))?.font ?? texts.find((t) => /^[A-Z ]{6,}$/.test(t.str))?.font;
  const symbolFont = texts.find((t) => t.str !== "•" && BULLET.test(t.str))?.font;
  const nameFont = texts[0]?.font;

  return pages.flatMap((page) => {
    const rows: PdfText[][] = [];
    for (const t of page.texts.filter((t) => t.str.trim()).sort((a, b) => b.y - a.y || a.x - b.x)) {
      const row = rows.at(-1);
      if (row && Math.abs(row[0].y - t.y) < 3) row.push(t);
      else rows.push([t]);
    }
    return rows.map((row) => {
      row.sort((a, b) => a.x - b.x);
      const bullet = BULLET.test(row[0].str);
      const pieces = (bullet ? row.slice(1) : row).flatMap((t) => cutLinks({
        ...t,
        // The symbol font stores the times sign under another letter
        str: t.font === symbolFont && t.str === "Ö" ? "×" : t.str.replace(/∼/g, "~"),
        bold: t.font === boldFont || t.font === nameFont,
        italic: false,
      }, page.links));
      return { pieces, bullet };
    });
  });
}

// Bullets become a list, and other lines become paragraphs
function toRich(lines: Line[]): string {
  const blocks: { bullet: boolean; pieces: Piece[]; breaks: Set<Piece> }[] = [];
  for (const line of lines) {
    if (!line.pieces.length) continue;
    const last = blocks.at(-1);
    if (line.bullet || !last) blocks.push({ bullet: line.bullet, pieces: [...line.pieces], breaks: new Set() });
    else {
      last.breaks.add(line.pieces[0]);
      last.pieces.push(...line.pieces);
    }
  }
  const paragraph = ({ pieces, breaks }: (typeof blocks)[number]): RichNode => {
    const content: RichNode[] = [];
    pieces.forEach((p, i) => {
      const last = pieces[i - 1];
      const gap = last && (breaks.has(p) ? !last.str.endsWith("-") : p.x - (last.x + last.width) > p.size * 0.12 && !/\($/.test(last.str.trim()));
      const text = p.str.replace(/\(\s+/g, "(").replace(/\s+/g, " ");
      const marks = [...(p.bold ? [{ type: "bold" }] : []), ...(p.href ? [{ type: "link", attrs: { href: p.href } }] : [])];
      const before = content.at(-1);
      const same = before && JSON.stringify(before.marks ?? []) === JSON.stringify(marks);
      if (before && gap && !before.text!.endsWith(" ") && !text.startsWith(" ")) {
        if (same || !before.marks) before.text += " ";
        else if (!marks.length) { content.push({ type: "text", text: ` ${text}` }); return; }
        else content.push({ type: "text", text: " " });
      }
      const now = content.at(-1);
      if (now && JSON.stringify(now.marks ?? []) === JSON.stringify(marks)) now.text += text;
      else content.push({ type: "text", text, ...(marks.length && { marks }) });
    });
    return { type: "paragraph", content };
  };
  const doc: RichNode[] = [];
  for (const block of blocks) {
    if (!block.bullet) { doc.push(paragraph(block)); continue; }
    if (doc.at(-1)?.type !== "bulletList") doc.push({ type: "bulletList", content: [] });
    doc.at(-1)!.content!.push({ type: "listItem", content: [paragraph(block)] });
  }
  return doc.length ? JSON.stringify({ type: "doc", content: doc }) : "";
}

// Splits "title ........ date" into its left side and its right side
function sides(line: Line): [Piece[], string] {
  const { pieces } = line;
  const at = pieces.findIndex((p, i) => i > 0 && p.x - (pieces[i - 1].x + pieces[i - 1].width) > 24);
  return at < 0 ? [pieces, ""] : [pieces.slice(0, at), join(pieces.slice(at))];
}

// An entry starts with a bold title and a date on the right
function entries(lines: Line[]) {
  const found: { left: Piece[]; date: string; rest: Line[] }[] = [];
  for (const line of lines) {
    const [left, right] = line.bullet ? [[], ""] : sides(line);
    if (left[0]?.bold && DATE.test(right)) found.push({ left, date: right, rest: [] });
    else found.at(-1)?.rest.push(line);
  }
  return found;
}
const titled = (left: Piece[]) => {
  const split = left.findIndex((p) => !p.bold);
  const name = join(split < 0 ? left : left.slice(0, split)).replace(/,$/, "");
  const after = split < 0 ? [] : left.slice(split);
  return { name, after, links: after.filter((p) => p.href) };
};

function readEducation(lines: Line[]): Entry[] {
  const [head, ...rows] = lines;
  const columns = (head?.pieces ?? []).map((p) => p.x);
  if (columns.length < 4) return [];
  const cells: string[][] = [];
  for (const { pieces } of rows) {
    // The last column is lined up on its right, so a cell belongs to it once it is past the middle of the gap
    const row = [0, 1, 2, 3].map((c) => join(pieces.filter((p) => {
      const column = p.x >= columns[3] - 20 ? 3 : p.x >= columns[2] - 4 ? 2 : p.x >= columns[1] - 4 ? 1 : 0;
      return column === c;
    })));
    if (row[0] || !cells.length) cells.push(row);
    else row.forEach((text, c) => { cells.at(-1)![c] = tidy(`${cells.at(-1)![c]} ${text}`); });
  }
  return cells.map(([when, course, place, marks]) => {
    const [start = "", end = ""] = when.split(/\s*[-–]\s*/);
    const type = /class xii|intermediate|12th/i.test(course) ? "Class XII" : /class x\b|matric|10th/i.test(course) ? "Class X"
      : /master|m\.?\s?tech|mba|post/i.test(course) ? "Post graduation" : /diploma/i.test(course) ? "Diploma" : "Graduation";
    const [, degree = course, field = ""] = course.match(/^(.*?)\s*\((.*)\)$/) ?? [];
    const [score = "", outOf = ""] = marks.endsWith("%") ? [marks.slice(0, -1), "100"] : marks.split("/");
    return { type, place, ...(!type.startsWith("Class") && { degree, field }), start, end: /^\d{4}/.test(end) ? end : "", score: score.trim(), outOf: outOf.trim() };
  });
}

export function readPortalResume(pages: PdfPage[]): Draft | null {
  const lines = readLines(pages);
  if (!lines.length) return null;
  const left = Math.min(...lines.filter((l) => !l.bullet).map((l) => l.pieces[0]?.x ?? Infinity));

  // Cut the page at its headings: bold capitals, alone on a line, at the left edge
  const parts: Record<string, Line[]> = { top: [] };
  let part = "top";
  for (const line of lines) {
    const text = join(line.pieces);
    const isHeading = !line.bullet && line.pieces.every((p) => p.bold) && line.pieces[0].x < left + 3 && /[A-Z]{4}/.test(text) && text === text.toUpperCase();
    const known = isHeading && parts.top.length > 0 && HEADINGS.find(([pattern]) => pattern.test(text));
    if (known) parts[part = known[1]] ??= [];
    else parts[part].push(line);
  }
  if (Object.keys(parts).length < 2) return null; // not a portal resume

  const draft: Draft = {};
  const put = (key: string, found: Entry[]) => {
    const kept = found.map((e) => Object.fromEntries(Object.entries(e).filter(([, v]) => v))).filter((e) => Object.keys(e).length);
    if (kept.length) draft[key] = [...(draft[key] ?? []), ...kept];
  };

  // Name, contact lines and profile links
  const [name, ...contact] = parts.top;
  const [first = "", ...last] = join(name.pieces).split(" ");
  const basics: Entry = { first, last: last.join(" ") };
  for (const line of contact) {
    const text = join(line.pieces);
    const [, label, value] = text.match(/^(\w+)\s*:\s*(.+)$/) ?? [];
    if (/phone|mobile/i.test(label)) basics.phone = value;
    else if (/email/i.test(label)) basics.email = value;
    else if (/location|address|city/i.test(label)) basics.place = value;
    else {
      put("links", line.pieces.filter((p) => p.href).map((p) => {
        const typed = p.str.trim();
        return { label: PROFILES.find((o) => o.toLowerCase() === typed.toLowerCase()) ?? typed, url: p.href! };
      }));
    }
  }
  put("basics", [basics]);

  put("summary", [{ text: toRich(parts.summary ?? []) }]);
  put("education", readEducation(parts.education ?? []));
  for (const [key, type] of [["internships", "Internship"], ["work", ""]]) {
    put("work", entries(parts[key] ?? []).map(({ left: title, date, rest }) => {
      const hasCompany = rest[0] && !rest[0].bullet;
      const [company, place] = hasCompany ? sides(rest[0]) : [[], ""];
      return { type, role: join(title), company: join(company), place, ...readDate(date), points: toRich(hasCompany ? rest.slice(1) : rest) };
    }));
  }
  put("projects", entries(parts.projects ?? []).map(({ left: title, date, rest }) => {
    const { name, links } = titled(title);
    const demo = links.find((l) => /demo|live|host/i.test(l.str));
    return { name, url: links.find((l) => l !== demo)?.href ?? "", demo: demo?.href ?? "", ...readDate(date), points: toRich(rest) };
  }));
  for (const key of ["publications", "certificates"]) {
    put(key, entries(parts[key] ?? []).map(({ left: title, date, rest }) => {
      const { name, after, links } = titled(title);
      const issuer = join(after.filter((p) => !p.href)).replace(/\(\s*\)/g, "").replace(/^[\s,]+|[\s,]+$/g, "");
      return { name, issuer, url: links[0]?.href ?? "", ...readDate(date), points: toRich(rest) };
    }));
  }

  // "Group: skill, skill", which may run on to a second line
  const groups: string[] = [];
  for (const line of parts.skills ?? []) {
    if (line.bullet || !groups.length) groups.push(join(line.pieces));
    else groups.push(`${groups.pop()} ${join(line.pieces)}`);
  }
  put("skills", groups.map((g) => {
    const [, group = "", items = g] = g.match(/^([^:,]+):\s*(.*)$/) ?? [];
    return { group, items };
  }));
  put("coursework", [{ text: toRich(parts.coursework ?? []) }]);
  put("achievements", [{ points: toRich(parts.achievements ?? []) }]);
  put("extra", [{ points: toRich(parts.extra ?? []) }]);
  return draft;
}
