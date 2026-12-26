"use client";

import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { toDoc } from "@/lib/rich";
import { safeLink } from "@/lib/safe-link";

const icon = (path: ReactNode) => (
  <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{path}</svg>
);

// Bold, italic, lists and links. Saves "" when there is no text.
export function RichText({ id, label, value, placeholder = "", onChange }: { id: string; label: string; value: string; placeholder?: string; onChange: (value: string) => void }) {
  const latest = useRef({ value, onChange });
  const [link, setLink] = useState<string | null>(null); // the address being typed, or null when closed

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: false, blockquote: false, code: false, codeBlock: false, horizontalRule: false, strike: false, underline: false,
        link: { openOnClick: false, isAllowedUri: (url) => safeLink(url) !== null },
      }),
      Placeholder.configure({ placeholder }),
    ],
    content: toDoc(value),
    editorProps: { attributes: { id, class: "rich-text", role: "textbox", "aria-multiline": "true", "aria-label": label } },
    onUpdate: ({ editor }) => {
      const next = editor.isEmpty ? "" : JSON.stringify(editor.getJSON());
      latest.current.value = next;
      latest.current.onChange(next);
    },
  });

  // Take in text that changed outside this box, such as a saved resume loading
  useEffect(() => {
    latest.current.onChange = onChange;
    if (editor && value !== latest.current.value) {
      latest.current.value = value;
      editor.commands.setContent(toDoc(value), { emitUpdate: false });
    }
  });

  const on = useEditorState({
    editor,
    selector: ({ editor: e }) => e && {
      bold: e.isActive("bold"), italic: e.isActive("italic"), bullets: e.isActive("bulletList"), numbers: e.isActive("orderedList"),
      link: e.isActive("link"), href: String(e.getAttributes("link").href ?? ""), nothing: e.state.selection.empty,
    },
  });

  const run = () => editor!.chain().focus();
  const applyLink = () => {
    const href = safeLink(link ?? "");
    if (!href) return;
    if (on?.nothing && !on.link) run().insertContent({ type: "text", text: link!.trim(), marks: [{ type: "link", attrs: { href } }] }).run();
    else run().extendMarkRange("link").setLink({ href }).run();
    setLink(null);
  };
  const tool = (name: string, active: boolean | undefined, path: ReactNode, act: () => void) => (
    <button type="button" aria-label={name} title={name} aria-pressed={!!active} disabled={!editor} onMouseDown={(e) => e.preventDefault()} onClick={act} className="grid size-8 cursor-pointer place-items-center rounded-md text-[#434a57] hover:bg-[#e1e5ea] aria-pressed:bg-[#e5f1ff] aria-pressed:text-brand-deep pointer-coarse:size-11">{icon(path)}</button>
  );

  return (
    <div className="overflow-hidden rounded-lg border border-[#c6cedb] bg-white focus-within:border-brand focus-within:outline-2 focus-within:-outline-offset-1 focus-within:outline-brand">
      <div role="group" aria-label={`${label} formatting`} className="flex gap-1 border-b border-[#e1e5ea] bg-[#f6f7f9] px-1.5 py-1">
        {tool("Bold", on?.bold, <path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z" />, () => run().toggleBold().run())}
        {tool("Italic", on?.italic, <path d="M11 5h6M7 19h6M14 5l-4 14" />, () => run().toggleItalic().run())}
        {tool("Bullet list", on?.bullets, <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />, () => run().toggleBulletList().run())}
        {tool("Numbered list", on?.numbers, <path d="M10 6h10M10 12h10M10 18h10M4 4.5 5.5 4v5M3.8 15.5c.5-1.3 2.7-1 2.5.4-.1.9-2.5 2.6-2.5 2.6h2.7" />, () => run().toggleOrderedList().run())}
        {tool("Link", on?.link || link !== null, <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />, () => setLink(link === null ? on?.href ?? "" : null))}
      </div>
      {link !== null && (
        <div className="flex flex-wrap gap-2 border-b border-[#e1e5ea] p-2">
          <input autoFocus aria-label="Web address" value={link} placeholder="github.com/you" onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); applyLink(); } if (e.key === "Escape") setLink(null); }} className="p-field w-auto min-w-0 flex-1" />
          <button type="button" onClick={applyLink} disabled={!safeLink(link)} className="p-btn p-btn-main disabled:cursor-not-allowed disabled:opacity-50">Add link</button>
          {on?.link && <button type="button" onClick={() => { run().extendMarkRange("link").unsetLink().run(); setLink(null); }} className="p-btn">Remove</button>}
        </div>
      )}
      <EditorContent editor={editor} className="min-h-[120px]" />
    </div>
  );
}
