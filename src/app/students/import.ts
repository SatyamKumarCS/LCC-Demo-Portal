"use server";

import { getDocumentProxy } from "unpdf";
import { site } from "@/content/site";
import { readPortalResume, type PdfPage } from "@/lib/portal-resume";
import type { Draft } from "@/lib/resume-draft";
import { safeLink } from "@/lib/safe-link";

const HOST = "my.newtonschool.co";
const PATH = /^\/template\/user\/[\w.-]{1,80}\/resume\/h\/[\w-]{1,80}\/?$/;
const MAX_BYTES = 5 * 1024 * 1024;

export type ImportResult = { draft: Draft } | { error: string };

// Reads a student's public resume from the Newton School portal.
// Only that site and that kind of page can be opened, so this can't be used to reach anything else.
export async function importResume(link: string): Promise<ImportResult> {
  if (!site.studentPreview) return { error: "This isn’t open yet." };

  let path = "";
  try {
    const url = new URL(safeLink(String(link).slice(0, 500)) ?? "");
    if (url.protocol === "https:" && url.host === HOST && PATH.test(url.pathname)) path = url.pathname;
  } catch {
    // Not a link at all.
  }
  if (!path) return { error: "That isn’t a portal resume link. It should start with my.newtonschool.co/template/user/" };

  let data: Uint8Array;
  try {
    const response = await fetch(`https://${HOST}${path}`, { redirect: "error", cache: "no-store", signal: AbortSignal.timeout(20_000) });
    if (response.status === 404) return { error: "The portal has no resume at that link. Copy it again and retry." };
    if (!response.ok || !response.body) return { error: "The portal didn’t answer. Please try again in a minute." };
    if (!response.headers.get("content-type")?.includes("application/pdf")) return { error: "That link doesn’t open a resume PDF. Copy it again and retry." };
    const chunks: Uint8Array[] = [];
    let size = 0;
    for await (const chunk of response.body as unknown as AsyncIterable<Uint8Array>) {
      size += chunk.length;
      if (size > MAX_BYTES) return { error: "That resume is too large to read." };
      chunks.push(chunk);
    }
    data = new Uint8Array(Buffer.concat(chunks));
  } catch {
    return { error: "The portal didn’t answer. Please try again in a minute." };
  }

  try {
    const pdf = await getDocumentProxy(data);
    try {
      const pages: PdfPage[] = [];
      for (let n = 1; n <= Math.min(pdf.numPages, 4); n++) {
        const page = await pdf.getPage(n);
        const { items } = await page.getTextContent();
        pages.push({
          width: page.view[2],
          texts: items.flatMap((i) => ("str" in i ? [{ str: i.str, x: i.transform[4], y: i.transform[5], width: i.width, size: i.transform[0], font: i.fontName }] : [])),
          links: (await page.getAnnotations()).flatMap((a) => (a.url ? [{ x1: a.rect[0], y1: a.rect[1], x2: a.rect[2], y2: a.rect[3], url: String(a.url) }] : [])),
        });
      }
      const draft = readPortalResume(pages);
      return draft ? { draft } : { error: "We couldn’t read that resume. Please fill in the sections below." };
    } finally {
      await pdf.loadingTask.destroy();
    }
  } catch (error) {
    console.error("Resume import failed", error instanceof Error ? error.message : "");
    return { error: "We couldn’t read that resume. Please fill in the sections below." };
  }
}
