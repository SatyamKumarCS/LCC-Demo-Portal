// Formatted text from the resume editor, stored as a JSON string.
export type RichNode = {
  type?: string;
  text?: string;
  content?: RichNode[];
  marks?: { type: string; attrs?: Record<string, unknown> }[];
};

// "Built **two** apps" with the stars turned into bold
const bold = (line: string) => line.split(/\*\*(.+?)\*\*/)
  .map((text, i): RichNode => ({ type: "text", text, ...(i % 2 && { marks: [{ type: "bold" }] }) }))
  .filter((n) => n.text);

// Reads saved text. Plain text also works: each line becomes a bullet, and **stars** become bold.
export function toDoc(value = ""): RichNode {
  try {
    const doc = JSON.parse(value) as RichNode;
    if (doc?.type === "doc") return doc;
  } catch {
    // Not JSON, so it is plain text.
  }
  const paragraphs = value.split("\n").map((l) => l.trim()).filter(Boolean).map((line): RichNode => ({ type: "paragraph", content: bold(line) }));
  if (paragraphs.length < 2) return { type: "doc", content: paragraphs };
  return { type: "doc", content: [{ type: "bulletList", content: paragraphs.map((p) => ({ type: "listItem", content: [p] })) }] };
}

const paragraphsOf = (node: RichNode): RichNode[] => (node.type === "paragraph" ? [node] : (node.content ?? []).flatMap(paragraphsOf));

// Each line or bullet: as plain text, with **stars** for bold, and whether it holds a link
export const linesOf = (value = "") => paragraphsOf(toDoc(value)).map((p, at) => {
  const parts = p.content ?? [];
  const isBold = (n: RichNode) => n.marks?.some((m) => m.type === "bold");
  return {
    at,
    text: parts.map((n) => n.text ?? " ").join("").trim(),
    starred: parts.map((n) => (isBold(n) && n.text?.trim() ? `**${n.text}**` : n.text ?? " ")).join("").trim(),
    linked: parts.some((n) => n.marks?.some((m) => m.type === "link")),
  };
}).filter((l) => l.text);

// The same text with one line rewritten
export function replaceLine(value: string, at: number, line: string) {
  const doc = structuredClone(toDoc(value));
  const paragraph = paragraphsOf(doc)[at];
  if (paragraph) paragraph.content = bold(line);
  return JSON.stringify(doc);
}
