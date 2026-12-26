"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { PostForm } from "@/components/post-form";
import { Pick } from "@/components/pick";
import { Rich } from "@/components/rich-view";
import { site } from "@/content/site";
import { addComment, excerpt, KINDS, nameOn, publish, questionsOf, removeComment, removePost, ROLES, toggleSaved, toggleVote, useCommunity, useMyName, type FeedPost, type Kind, type Post } from "@/lib/community";
import { linesOf } from "@/lib/rich";
import { ago, useNow } from "@/lib/now";
import { month } from "@/lib/resume-draft";
import { colourOf, initialsOf, setStudentName } from "@/lib/student";

const Icon = ({ d, className = "size-5", fill = "none" }: { d: string; className?: string; fill?: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill={fill} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const UP = "M12 4 5 11.5h4V20h6v-8.5h4z";
const TALK = "M20 11.5a7.5 7.5 0 0 1-11 6.6L4 19.5l1.4-4.6A7.5 7.5 0 1 1 20 11.5z";
const STAR = "m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z";
const MARK = "M7 4h10v16l-5-4-5 4z";

// Every view has its own address, so Back works and links can be shared
const go = (params: Record<string, string>, replace = false) => {
  const query = new URLSearchParams(params).toString();
  history[replace ? "replaceState" : "pushState"](null, "", query ? `?${query}` : location.pathname);
};

const CARD = "rounded-2xl bg-white shadow-[inset_0_0_0_1px_#e1e5ea]";

function Avatar({ name, hidden }: { name: string; hidden?: boolean }) {
  const unnamed = hidden || !name;
  return <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-xl text-[15px] font-[650] ${unnamed ? "bg-[#e1e5ea] text-[#434a57]" : colourOf(name)}`}>{unnamed ? <Icon d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20c.7-4 3.5-6 7.5-6s6.8 2 7.5 6" /> : initialsOf(name)}</span>;
}

function Byline({ post, now }: { post: FeedPost; now: number }) {
  return (
    <div className="min-w-0 text-[13px] leading-5 text-[#5b6271]">
      <p className="flex flex-wrap items-center gap-x-2">
        <span className="text-[15px] font-[600] text-[#16191d]">{nameOn(post)}</span>
        {!post.hidden && post.as !== "student" && <span className={`rounded-full px-2 text-xs leading-5 font-[600] ${post.as === "teacher" ? "bg-[#e5f1ff] text-brand-deep" : "bg-[#d9fced] text-[#00613f]"}`}>{ROLES[post.as]}</span>}
      </p>
      <p>{ago(post.at, now)}{post.mine && ", your post"}</p>
    </div>
  );
}

const Stars = ({ rating }: { rating: number }) => (
  <span role="img" aria-label={`${rating} out of 5`} className="inline-flex text-[#e09000]">{[1, 2, 3, 4, 5].map((n) => <Icon key={n} className="size-4" fill={n <= Math.round(rating) ? "currentColor" : "none"} d={STAR} />)}</span>
);

const HOUSE = "M4 20V5.5L13 3v17M13 9h7v11M3 20h18M7.5 8.5h2M7.5 12h2M7.5 15.5h2M16.5 13v.01M16.5 16.5v.01";
const KIND_STYLE: Record<Kind, string> = { interview: "bg-[#e5f1ff] text-brand-deep", oa: "bg-navy text-white", review: "bg-[#fff0cc] text-[#7a4100]", advice: "bg-[#d9fced] text-[#00613f]", question: "bg-[#edeff3] text-[#434a57]" };
const KindTag = ({ kind }: { kind: Kind }) => <span className={`inline-block shrink-0 rounded-full px-3 text-xs leading-7 font-[600] ${KIND_STYLE[kind]}`}>{{ interview: "Interview", oa: "Online assessment", review: "Company review", advice: "Advice", question: "Question" }[kind]}</span>;

// Where it was, and how it went
function Facts({ post }: { post: FeedPost }) {
  if (!post.company && !post.difficulty && !post.result) return null;
  const level = ["Easy", "Medium", "Hard"].indexOf(post.difficulty ?? "") + 1;
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 leading-5">
      {post.company && <span className="flex min-w-0 items-center gap-2 font-[600] wrap-anywhere"><Icon d={HOUSE} className="size-[18px] text-brand" />{post.company}</span>}
      {level > 0 && <span className="flex items-center gap-2 text-[#434a57]"><span aria-hidden className="flex items-end gap-0.5">{[1, 2, 3].map((n) => <span key={n} className={`w-1 rounded-sm ${["h-1.5", "h-2.5", "h-3.5"][n - 1]} ${n <= level ? "bg-brand" : "bg-[#d3d9e2]"}`} />)}</span>{post.difficulty}</span>}
      {post.result && <span className={`flex items-center gap-1.5 ${post.result === "Selected" ? "font-[600] text-[#00613f]" : "text-[#434a57]"}`}>{post.result === "Selected" && <Icon d="m5 12.5 4.5 4.5L19 7.5" className="size-[18px]" />}{post.result}</span>}
    </div>
  );
}

// The part of a post people scan for: its rounds, questions or rating
function Highlight({ post }: { post: FeedPost }) {
  const rounds = post.rounds.filter((r) => r.name || r.questions.trim());
  const box = "mt-4 rounded-xl bg-[#f4f7fb]";
  if (post.kind === "interview" && rounds.length > 0) {
    return (
      <ol aria-label="Rounds" className={`${box} flex flex-wrap gap-x-7 gap-y-2.5 px-4 py-3.5`}>
        {rounds.map((r, i) => (
          <li key={i} className="flex min-w-0 items-center gap-2 leading-5 wrap-anywhere"><span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-deep text-xs font-[650] text-white">{i + 1}</span>{r.name || `Round ${i + 1}`}</li>
        ))}
      </ol>
    );
  }
  const questions = post.kind === "oa" ? rounds.flatMap((r) => questionsOf(r.questions)) : [];
  if (questions.length) {
    return (
      <div className={`${box} px-4 py-3.5`}>
        <ol className="grid list-decimal gap-1.5 pl-5 leading-5 marker:font-[600] marker:text-brand-deep">{questions.slice(0, 2).map((q, i) => <li key={i} className="wrap-anywhere">{q}</li>)}</ol>
        {questions.length > 2 && <p className="mt-2 text-[13px] leading-5 font-[550] text-brand-deep">{questions.length - 2} more in the post</p>}
      </div>
    );
  }
  if (post.kind === "review" && post.rating) {
    return <div className={`${box} flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3`}><span aria-hidden className="text-[28px] leading-9 font-[650]">{post.rating}<span className="text-base font-[450] text-[#5b6271]">/5</span></span><Stars rating={post.rating} />{post.pay && <span className="ml-auto font-[600] wrap-anywhere">{post.pay}</span>}</div>;
  }
  return null;
}

const action = "relative z-1 flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full px-3 font-[550] text-[#434a57] transition-colors hover:bg-[#edeff3] hover:text-[#16191d] aria-pressed:text-brand-deep pointer-coarse:min-h-11";
const Vote = ({ post }: { post: FeedPost }) => (
  <button type="button" aria-pressed={post.voted} aria-label={`Upvote, ${post.count} ${post.count === 1 ? "vote" : "votes"}`} onClick={() => toggleVote(post.id)} className={`${action} bg-[#edf1f7] aria-pressed:bg-brand-deep aria-pressed:text-white`}><Icon d={UP} fill={post.voted ? "currentColor" : "none"} />{post.count}</button>
);
const Save = ({ post }: { post: FeedPost }) => (
  <button type="button" aria-pressed={post.saved} onClick={() => toggleSaved(post.id)} className={action}><Icon d={MARK} fill={post.saved ? "currentColor" : "none"} />{post.saved ? "Saved" : "Save"}<span className="sr-only">: {post.title}</span></button>
);

function Thread({ post, now, onBack, onDelete }: { post: FeedPost; now: number; onBack: () => void; onDelete: () => void }) {
  const known = useMyName();
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, []);

  const reply = (e: FormEvent) => {
    e.preventDefault();
    const author = known || name.trim().replace(/\s+/g, " ");
    if (!author) return setError("Add your name first.");
    if (!text.trim()) return setError("Write something first.");
    if (!known) setStudentName(author);
    addComment({ id: crypto.randomUUID(), post: post.id, author, text: text.trim(), at: Date.now() });
    setText("");
    setError("");
  };
  const facts = [["Role", post.role], ["When", month(post.month, true)], ["Pay", post.kind === "review" && post.rating ? "" : post.pay]].filter(([, v]) => v);

  return (
    <div className="mx-auto w-full max-w-[820px]">
      <button type="button" onClick={onBack} className="mb-4 flex min-h-11 cursor-pointer items-center gap-2 font-[600] text-brand-deep hover:underline"><Icon className="size-4" d="m15 6-6 6 6 6" />All posts</button>
      <article className={`${CARD} p-5 sm:p-8`}>
        <div className="flex items-start gap-3"><Avatar name={post.author} hidden={post.hidden} /><Byline post={post} now={now} /><span className="ml-auto max-sm:hidden"><KindTag kind={post.kind} /></span></div>
        <span className="mt-4 inline-block sm:hidden"><KindTag kind={post.kind} /></span>
        <h2 ref={title} tabIndex={-1} className="mt-5 mb-3 text-[26px] max-sm:mt-2 leading-8 font-[650] tracking-[-0.01em] wrap-anywhere outline-none sm:text-[30px] sm:leading-9">{post.title}</h2>
        <Facts post={post} />
        {post.kind === "review" && <Highlight post={post} />}
        {facts.length > 0 && <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2">{facts.map(([k, v]) => <div key={k}><dt className="text-[13px] leading-5 text-[#5b6271]">{k}</dt><dd className="font-[550]">{v}</dd></div>)}</dl>}
        {post.rounds.some((r) => r.name || r.questions.trim()) && (
          <ol className="mt-7 grid grid-cols-1">
            {post.rounds.filter((r) => r.name || r.questions.trim()).map((r, i, all) => (
              <li key={i} className="relative flex gap-4 pb-7 last:pb-0">
                {i < all.length - 1 && <span aria-hidden className="absolute top-8 bottom-0 left-[15px] w-0.5 bg-[#d5e3f5]" />}
                <span aria-hidden className="relative grid size-8 shrink-0 place-items-center rounded-full bg-brand-deep text-[13px] font-[650] text-white">{post.kind === "oa" ? "?" : i + 1}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[17px] leading-8 font-[650] wrap-anywhere">{post.kind === "oa" ? "Questions asked" : r.name || `Round ${i + 1}`}</h3>
                  <ul className="mt-1.5 grid gap-2">{questionsOf(r.questions).map((q, n) => <li key={n} className="rounded-xl bg-[#f4f7fb] px-4 py-2.5 text-[15px] leading-6 wrap-anywhere">{q}</li>)}</ul>
                </div>
              </li>
            ))}
          </ol>
        )}
        {post.body && <div className="mt-7 grid max-w-[70ch] gap-2.5 text-base leading-7 wrap-anywhere [&_a]:text-brand-deep [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-[650] [&_ul]:grid [&_ul]:list-disc [&_ul]:gap-1.5 [&_ul]:pl-5"><Rich text={post.body} /></div>}
        <div className="mt-7 flex flex-wrap items-center gap-1.5 border-t border-[#edeff3] pt-4">
          <Vote post={post} /><Save post={post} />
          {post.mine && <><button type="button" onClick={() => go({ write: post.id })} className={action}>Edit</button><button type="button" onClick={onDelete} className={`${action} text-[#b3261e]`}>Delete</button></>}
        </div>
      </article>

      <section aria-labelledby="comments" className={`${CARD} mt-4 p-5 sm:p-8`}>
        <h3 id="comments" className="text-lg leading-7 font-[600]">{post.comments.length} {post.comments.length === 1 ? "comment" : "comments"}</h3>
        <form onSubmit={reply} noValidate className="mt-3">
          {!known && <><label htmlFor="comment-name" className="mb-1 block font-[550]">Your name</label><input id="comment-name" value={name} maxLength={60} autoComplete="name" onChange={(e) => setName(e.target.value)} className="p-field mb-3" /></>}
          <label htmlFor="comment" className="mb-1 block font-[550]">Add a comment</label>
          <textarea id="comment" rows={3} maxLength={2000} value={text} aria-describedby="comment-error" onChange={(e) => { setText(e.target.value); setError(""); }} className="p-field resize-y" />
          <p id="comment-error" role="alert" className="text-[#b3261e]">{error}</p>
          <button type="submit" className="p-btn p-btn-main mt-2">Comment</button>
        </form>
        <ul className="mt-5 divide-y divide-[#e1e5ea]">
          {post.comments.map((c) => (
            <li key={c.id} className="flex gap-3 py-4">
              <Avatar name={c.author} />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] leading-5 text-[#5b6271]"><span className="mr-2 font-[550] text-[#16191d]">{c.author}</span>{ago(c.at, now)}</p>
                <p className="mt-0.5 wrap-anywhere whitespace-pre-line">{c.text}</p>
                {c.mine && <button type="button" onClick={() => removeComment(c.id)} className="min-h-8 cursor-pointer text-[13px] font-[550] text-[#b3261e] hover:underline pointer-coarse:min-h-11">Delete<span className="sr-only"> comment</span></button>}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

type Tab = Kind | "all" | "saved" | "mine";

export function Community({ children }: { children: ReactNode }) {
  const now = useNow();
  const params = useSearchParams();
  const { posts, draft } = useCommunity();
  const [tab, setTab] = useState<Tab>("all");
  const [sort, setSort] = useState<"votes" | "new">("new");
  const [query, setQuery] = useState("");
  const [removed, setRemoved] = useState<Post | null>(null);
  const last = useRef<string | null>(null); // the post to return to in the list

  const id = params.get("post");
  const write = params.get("write");
  const company = params.get("company") ?? "";
  const post = posts.find((p) => p.id === id);
  const view = write ? `write ${write}` : post ? post.id : "feed";

  useEffect(() => {
    document.querySelector("main")?.scrollTo({ top: 0, behavior: "instant" });
    scrollTo({ top: 0, behavior: "instant" });
    if (view === "feed" && last.current) document.getElementById(`post-${last.current}`)?.focus();
    last.current = view.startsWith("write") || view === "feed" ? null : view;
  }, [view]);

  if (!now) return null;
  const home = (): Record<string, string> => (company ? { company } : {});

  if (write) {
    const editing = posts.find((p) => p.id === write && p.mine);
    return <div className="p-5"><PostForm key={write} editing={editing} onDone={(done) => go(done ? { post: done } : editing ? { post: editing.id } : {}, true)} /></div>;
  }
  if (post) {
    return <div className="p-5"><Thread key={post.id} post={post} now={now} onBack={() => go(home())} onDelete={() => { const { mine, voted, saved, count, comments, ...plain } = post; void [mine, voted, saved, count, comments]; removePost(post.id); setRemoved(plain); go({}, true); }} /></div>;
  }

  const same = (a = "", b = "") => a.trim().toLowerCase() === b.trim().toLowerCase();
  const words = query.trim().toLowerCase();
  const shown = posts
    .filter((p) => (tab === "all" ? true : tab === "saved" ? p.saved : tab === "mine" ? p.mine : p.kind === tab))
    .filter((p) => (!company || same(p.company, company)) && [p.title, p.company, p.role, excerpt(p)].join(" ").toLowerCase().includes(words))
    .sort((a, b) => (sort === "votes" ? b.count - a.count : 0) || b.at - a.at);

  // Every company people have written about, with its average rating
  const companies = [...new Map(posts.filter((p) => p.company?.trim()).map((p) => [p.company!.trim().toLowerCase(), p.company!.trim()])).values()].map((name) => {
    const about = posts.filter((p) => same(p.company, name));
    const ratings = about.flatMap((p) => (p.kind === "review" && p.rating ? [p.rating] : []));
    return { name, posts: about.length, rating: ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : null };
  }).sort((a, b) => b.posts - a.posts || a.name.localeCompare(b.name));
  const tabs: [Tab, string][] = [["all", "All"], ...KINDS.map((k): [Tab, string] => [k.key, k.tab]), ["saved", "Saved"], ["mine", "Your posts"]];
  const filtered = tab !== "all" || !!company || !!words;

  return (
    <div className="grid grid-cols-1 gap-5 p-5">
      {site.studentPreview && <p className="rounded-lg bg-[#fff0cc] px-4 py-2 text-[#7a4100]">Posts by “Sample” people are made up, so you can try the page. Anything you post is saved only in this browser.</p>}
      <div className="grid grid-cols-1 items-start gap-x-7 gap-y-8 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <h2 className="text-[26px] leading-8 font-[650] tracking-[-0.01em] text-balance xl:text-[30px] xl:leading-9">Know what they’ll ask before you walk in</h2>
            <button type="button" onClick={() => go({ write: "new" })} className="flex min-h-12 cursor-pointer items-center gap-2 rounded-xl bg-brand-deep px-5 text-[15px] font-[600] text-white transition-colors hover:bg-navy"><Icon className="size-[18px]" d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" />{draft ? "Finish your post" : "Create a post"}</button>
          </div>
          <div className="relative mt-4">
            <Icon className="pointer-events-none absolute top-1/2 left-5 size-[22px] -translate-y-1/2 text-brand-deep" d="M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0zM20 20l-4-4" />
            <input type="search" aria-label="Search posts" placeholder="Search a company, role or question" value={query} onChange={(e) => setQuery(e.target.value)} className="h-14 w-full rounded-2xl border border-[#c6cedb] bg-white pr-5 pl-[52px] text-base text-ellipsis transition-shadow outline-none placeholder:text-[#6b7385] hover:border-brand focus:border-brand focus:shadow-[0_0_0_4px_#0673f92e]" />
          </div>
          <div role="group" aria-label="Kind of post" className="mt-4 flex gap-x-6 overflow-x-auto border-b border-[#cfd9e6]">
            {tabs.map(([key, label]) => <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} className="min-h-11 shrink-0 cursor-pointer border-b-[3px] border-transparent font-[550] whitespace-nowrap text-[#5b6271] -outline-offset-3 transition-colors hover:text-[#16191d] aria-pressed:border-brand aria-pressed:text-brand-deep">{label}</button>)}
          </div>
          <div className="mt-4 mb-3 flex flex-wrap items-center gap-3">
            <div role="group" aria-label="Sort" className="flex rounded-full bg-[#d9e6f7] p-1">
              {([["new", "Newest"], ["votes", "Most votes"]] as const).map(([key, label]) => <button key={key} type="button" aria-pressed={sort === key} onClick={() => setSort(key)} className="min-h-8 cursor-pointer rounded-full px-3.5 font-[550] text-[#434a57] transition-colors aria-pressed:bg-white aria-pressed:text-[#16191d] aria-pressed:shadow-[0_1px_3px_#00245226] pointer-coarse:min-h-10">{label}</button>)}
            </div>
            {companies.length > 0 && <div className="min-w-0 xl:hidden"><Pick label="Company" value={companies.find((c) => same(c.name, company))?.name ?? ""} set={(v) => go(v ? { company: v } : {}, true)} options={[["", "All companies"], ...companies.map((c): [string, string] => [c.name, c.name])]} /></div>}
            <p role="status" className="ml-auto text-[#434a57]">{shown.length} {shown.length === 1 ? "post" : "posts"}</p>
          </div>
          {company && <p className="mb-3 flex flex-wrap items-center justify-between gap-x-4 text-base"><span>Posts about <strong className="font-[650]">{company}</strong></span><button type="button" onClick={() => go({}, true)} className="min-h-8 cursor-pointer text-sm font-[550] text-brand-deep underline underline-offset-4 pointer-coarse:min-h-11">Show all companies</button></p>}
          <div role="status">{removed && <p className={`${CARD} mb-3 flex items-center justify-between gap-3 px-5 py-2`}><span>Post deleted</span><button type="button" onClick={() => { publish(removed); setRemoved(null); }} className="min-h-8 cursor-pointer font-[550] text-brand-deep underline underline-offset-4 pointer-coarse:min-h-11">Undo</button></p>}</div>

          {shown.length ? (
            <ul className="grid grid-cols-1 gap-4">
              {shown.map((p) => (
                <li key={p.id} className="group relative min-w-0 rounded-2xl bg-white p-5 shadow-[inset_0_0_0_1px_#e1e5ea] transition duration-300 hover:shadow-[inset_0_0_0_1px_#8fc1ff,0_16px_32px_-16px_#00245240] motion-safe:hover:-translate-y-0.5 motion-safe:starting:translate-y-3 motion-safe:starting:opacity-0 sm:p-6">
                  <div className="flex items-start gap-3"><Avatar name={p.author} hidden={p.hidden} /><Byline post={p} now={now} /><span className="ml-auto max-sm:hidden"><KindTag kind={p.kind} /></span></div>
                  <span className="mt-3 inline-block sm:hidden"><KindTag kind={p.kind} /></span>
                  <h3 className="mt-3.5 text-lg leading-6 font-[650] wrap-anywhere max-sm:mt-2 sm:text-xl sm:leading-7">
                    <button id={`post-${p.id}`} type="button" onClick={() => go({ ...home(), post: p.id })} className="cursor-pointer text-left transition-colors group-hover:text-brand-deep after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-amber">{p.title}</button>
                  </h3>
                  <div className="mt-2 empty:hidden"><Facts post={p} /></div>
                  <Highlight post={p} />
                  {linesOf(p.body).length > 0 && <p className="mt-3.5 line-clamp-2 max-w-[75ch] text-[15px] leading-6 wrap-anywhere text-[#434a57]">{linesOf(p.body).map((l) => l.text).join(" ")}</p>}
                  <div className="mt-4 flex items-center gap-1.5">
                    <Vote post={p} />
                    <span className="flex items-center gap-1.5 px-3 font-[550] text-[#434a57]"><Icon d={TALK} />{p.comments.length}<span className="sr-only"> comments</span></span>
                    <span className="ml-auto"><Save post={p} /></span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className={`${CARD} px-6 py-14 text-center`}>
              <p className="text-lg font-[600]">{tab === "saved" && !posts.some((p) => p.saved) ? "Nothing saved yet" : tab === "mine" && !posts.some((p) => p.mine) ? "You haven’t posted yet" : filtered ? "No posts match" : "No posts yet"}</p>
              <p className="mt-1 text-[#5b6271]">{tab === "saved" ? "Press Save on a post to find it here." : "Share an interview, a review or a question to help the next batch."}</p>
              {filtered && <button type="button" onClick={() => { setTab("all"); setQuery(""); if (company) go({}, true); }} className="p-btn mt-4">Show all posts</button>}
            </div>
          )}
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-5">
          {companies.length > 0 && (
            <aside aria-labelledby="companies" className={`${CARD} p-5 max-xl:hidden`}>
              <h2 id="companies" className="text-base leading-6 font-[650]">Companies</h2>
              <ul className="-mx-2 mt-2 grid gap-1">
                {companies.slice(0, 8).map((c) => (
                  <li key={c.name}><button type="button" aria-pressed={same(c.name, company)} onClick={() => go(same(c.name, company) ? {} : { company: c.name }, true)} className="flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl p-2 text-left transition-colors hover:bg-[#f6f7f9] aria-pressed:bg-[#e5f1ff]">
                    <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-soft text-[13px] font-[650] text-navy">{initialsOf(c.name)}</span>
                    <span className="min-w-0 flex-1"><span className="block leading-5 font-[600] wrap-anywhere">{c.name}</span><span className="block text-xs leading-[18px] text-[#5b6271]">{c.posts} {c.posts === 1 ? "post" : "posts"}</span></span>
                    {c.rating !== null && <span className="flex items-center gap-1 text-[13px] font-[600]"><Icon className="size-4 text-[#e09000]" fill="currentColor" d={STAR} /><span className="sr-only">Rated </span>{Number(c.rating.toFixed(1))}</span>}
                  </button></li>
                ))}
              </ul>
            </aside>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
