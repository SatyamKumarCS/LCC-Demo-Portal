import { Fragment, type ReactNode } from "react";
import { toDoc, type RichNode } from "@/lib/rich";
import { safeLink } from "@/lib/safe-link";

// Draws the editor's formatted text
function nodes(list: RichNode[] = []): ReactNode {
  return list.map((n, i) => {
    if (n.type === "text") {
      return (n.marks ?? []).reduce<ReactNode>((inner, mark) => {
        if (mark.type === "bold") return <strong key={i}>{inner}</strong>;
        if (mark.type === "italic") return <em key={i}>{inner}</em>;
        const href = mark.type === "link" && safeLink(String(mark.attrs?.href ?? ""));
        return href ? <a key={i} href={href} target="_blank" rel="noreferrer">{inner}</a> : inner;
      }, <Fragment key={i}>{n.text}</Fragment>);
    }
    if (n.type === "hardBreak") return <br key={i} />;
    if (n.type === "bulletList") return <ul key={i}>{nodes(n.content)}</ul>;
    if (n.type === "orderedList") return <ol key={i}>{nodes(n.content)}</ol>;
    if (n.type === "listItem") return <li key={i}>{nodes(n.content)}</li>;
    return <p key={i}>{nodes(n.content)}</p>;
  });
}
export const Rich = ({ text }: { text?: string }) => <>{nodes(toDoc(text).content)}</>;
