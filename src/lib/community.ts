import { sampleComments, samplePosts } from "@/content/community";
import { site } from "@/content/site";
import { fullName, personal, useDraft } from "@/lib/resume-draft";
import { linesOf } from "@/lib/rich";
import { createSaved } from "@/lib/saved";
import { useStudentName } from "@/lib/student";

export type Kind = "interview" | "oa" | "review" | "advice" | "question";
export type Post = {
  id: string;
  kind: Kind;
  title: string;
  company?: string;
  role?: string;
  month?: string; // "2026-12"
  difficulty?: string;
  result?: string;
  rating?: number;
  pay?: string;
  rounds: { name: string; questions: string }[]; // one question on each line
  body: string; // plain text, or what the text editor saves
  author: string;
  as: "student" | "placed" | "teacher";
  hidden?: boolean; // show the post without the author's name
  at: number;
  votes?: number; // from other people
};
export type Comment = { id: string; post: string; author: string; text: string; at: number };

export const KINDS: { key: Kind; tab: string; label: string }[] = [
  { key: "interview", tab: "Interviews", label: "Interview experience" },
  { key: "oa", tab: "Online assessments", label: "Online assessment questions" },
  { key: "review", tab: "Company reviews", label: "Company review" },
  { key: "advice", tab: "Advice", label: "Advice" },
  { key: "question", tab: "Questions", label: "Question" },
];
export const ROLES = { placed: "Placed student", teacher: "Teacher", student: "Student" };
// Sharing experience is for people who have it. Anyone can ask.
export const allowed = (as: Post["as"]): Kind[] => (as === "placed" ? ["interview", "oa", "review", "advice", "question"] : as === "teacher" ? ["advice", "interview", "oa", "review", "question"] : ["question"]);

// Kept in this browser, so classmates can't see it yet. Swap for server calls once accounts exist.
type Mine = { posts: Post[]; comments: Comment[]; votes: string[]; saved: string[]; draft: Post | null };
export const community = createSaved<Mine>("lcc-community", { posts: [], comments: [], votes: [], saved: [], draft: null });
const change = (edit: (m: Mine) => Partial<Mine>) => { const m = community.read(); community.write({ ...m, ...edit(m) }); };
const flip = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

export const toggleVote = (id: string) => change((m) => ({ votes: flip(m.votes, id) }));
export const toggleSaved = (id: string) => change((m) => ({ saved: flip(m.saved, id) }));
export const keepDraft = (draft: Post | null) => change(() => ({ draft }));
export const publish = (post: Post) => change((m) => ({ posts: m.posts.some((p) => p.id === post.id) ? m.posts.map((p) => (p.id === post.id ? post : p)) : [post, ...m.posts] }));
export const removePost = (id: string) => change((m) => ({ posts: m.posts.filter((p) => p.id !== id) }));
export const addComment = (comment: Comment) => change((m) => ({ comments: [...m.comments, comment] }));
export const removeComment = (id: string) => change((m) => ({ comments: m.comments.filter((c) => c.id !== id) }));

export type FeedPost = Post & { mine: boolean; voted: boolean; saved: boolean; count: number; comments: (Comment & { mine: boolean })[] };
export function useCommunity(): { posts: FeedPost[]; draft: Post | null } {
  const m = community.use();
  const samples = site.studentPreview;
  const comments = [...(samples ? sampleComments : []).map((c) => ({ ...c, mine: false })), ...m.comments.map((c) => ({ ...c, mine: true }))].sort((a, b) => a.at - b.at);
  const view = (p: Post, mine: boolean): FeedPost => {
    const voted = m.votes.includes(p.id);
    return { ...p, mine, voted, saved: m.saved.includes(p.id), count: (p.votes ?? 0) + (voted ? 1 : 0), comments: comments.filter((c) => c.post === p.id) };
  };
  return { posts: [...m.posts.map((p) => view(p, true)), ...(samples ? samplePosts : []).map((p) => view(p, false))], draft: m.draft };
}

export const useMyName = () => fullName(personal(useDraft(), useStudentName()));
export const questionsOf = (text: string) => text.split("\n").map((q) => q.trim()).filter(Boolean);
export const excerpt = (p: Post) => [...linesOf(p.body).map((l) => l.text), ...p.rounds.flatMap((r) => questionsOf(r.questions))].join(" ");
export const nameOn = (p: Post) => (p.hidden ? ROLES[p.as] : p.author);
