/**
 * Demo-mode answers for the AI assistant, built only from BEALTHY's own content.
 * Shared by /api/assistant (server) and the chat itself on a static host (GitHub Pages), where there is no server.
 */
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/dictionaries";
import { searchSite, type SearchHit } from "@/lib/search";

export type AssistantSource = { title: string; path: string; kind: SearchHit["kind"] };

/** Site content relevant to the question: results reasonably close to the best match. */
export function relevantHits(question: string, lang: Locale): SearchHit[] {
  const found = searchSite(question, lang, { limit: 4, kinds: ["topics", "articles", "tests", "pages"] });
  return found.filter((h) => h.score >= found[0].score * 0.5);
}

export const toSources = (hits: SearchHit[]): AssistantSource[] => hits.slice(0, 3).map((h) => ({ title: h.title, path: h.path, kind: h.kind }));

function firstSentences(text: string, max = 340) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("."));
  return end > 120 ? cut.slice(0, end + 1) : cut.trimEnd() + "…";
}

/** The demo answer text for a set of hits. */
export function demoAnswer(hits: SearchHit[], t: Dictionary["assistant"]): string {
  if (!hits.length) return t.demoNoMatch;
  const top = hits[0];
  const detail = top.body ? `\n\n${firstSentences(top.body)}` : "";
  let answer = `${t.demoIntro}\n\n**${top.title}**\n${top.snippet}${detail}`;
  if (hits.length > 1) answer += `\n\n${t.demoMore}\n${hits.slice(1, 3).map((h) => `- ${h.title}`).join("\n")}`;
  return answer;
}
