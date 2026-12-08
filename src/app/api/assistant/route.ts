import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { getDictionary } from "@/dictionaries";
import { isCrisisText } from "@/config/crisis";
import { searchSite, type SearchHit } from "@/lib/search";
import { systemPrompt } from "@/lib/assistant/system-prompt";
import { integrations } from "@/lib/supabase/config";

/**
 * POST /api/assistant — streams newline-delimited JSON events:
 *   {type:"meta", mode, sources} · {type:"crisis"} · {type:"text", text} · {type:"error", code} · {type:"done"}
 *
 * Without ANTHROPIC_API_KEY (or BEALTHY_AI=on with an `ant auth login` sign-in) the route runs in demo mode: answers are built from BEALTHY's own content.
 * Messages are never logged or stored.
 */
const MODEL = "claude-opus-5-5";
const MAX_CHARS = 2000;

const bodySchema = z.object({
  lang: z.enum(["mn", "en"]),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(MAX_CHARS) }))
    .min(1)
    .max(20)
    .refine((m) => m[m.length - 1].role === "user", "last message must be from the user"),
});

type Event =
  | { type: "meta"; mode: "ai" | "demo"; sources: { title: string; path: string; kind: SearchHit["kind"] }[] }
  | { type: "crisis" }
  | { type: "text"; text: string }
  | { type: "error"; code: "refusal" | "rate" | "unavailable" }
  | { type: "done" };

/* Simple per-IP limit for the paid model path. In-memory: resets on deploy and is per instance. */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 15;
const hitsByIp = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hitsByIp.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hitsByIp.set(ip, recent);
  if (hitsByIp.size > 5000) hitsByIp.clear();
  return recent.length > MAX_PER_WINDOW;
}

let client: Anthropic | null = null;
const getClient = () => (client ??= new Anthropic());

function firstSentences(text: string, max = 340) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("."));
  return end > 120 ? cut.slice(0, end + 1) : cut.trimEnd() + "…";
}

export async function POST(req: Request) {
  let body: z.infer<typeof bodySchema>;
  try {
    body = bodySchema.parse(await req.json());
  } catch {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }
  const { lang, messages } = body;
  const t = getDictionary(lang).assistant;
  const question = messages[messages.length - 1].content;
  const aiEnabled = integrations.ai;
  const found = searchSite(question, lang, { limit: 4, kinds: ["topics", "articles", "tests", "pages"] });
  // Keep only results reasonably close to the best match.
  const hits = found.filter((h) => h.score >= found[0].score * 0.5);
  const sources = hits.slice(0, 3).map((h) => ({ title: h.title, path: h.path, kind: h.kind }));

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (e: Event) => controller.enqueue(encoder.encode(JSON.stringify(e) + "\n"));
      try {
        // Crisis language is answered with fixed, reviewed text and verified contacts — never by the model.
        if (isCrisisText(question)) {
          send({ type: "meta", mode: aiEnabled ? "ai" : "demo", sources: [] });
          send({ type: "crisis" });
          send({ type: "text", text: t.crisisReply });
          send({ type: "done" });
          return;
        }

        if (!aiEnabled) {
          send({ type: "meta", mode: "demo", sources });
          let answer: string;
          if (!hits.length) answer = t.demoNoMatch;
          else {
            const top = hits[0];
            const detail = top.body ? `\n\n${firstSentences(top.body)}` : "";
            answer = `${t.demoIntro}\n\n**${top.title}**\n${top.snippet}${detail}`;
            if (hits.length > 1) answer += `\n\n${t.demoMore}\n${hits.slice(1, 3).map((h) => `- ${h.title}`).join("\n")}`;
          }
          // Reveal in small chunks so demo and AI answers feel the same in the UI.
          for (const chunk of answer.match(/[\s\S]{1,24}/g) ?? []) {
            if (req.signal.aborted) return;
            send({ type: "text", text: chunk });
            await new Promise((r) => setTimeout(r, 18));
          }
          send({ type: "done" });
          return;
        }

        const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
        if (rateLimited(ip)) {
          send({ type: "meta", mode: "ai", sources: [] });
          send({ type: "error", code: "rate" });
          send({ type: "done" });
          return;
        }

        send({ type: "meta", mode: "ai", sources });
        const context = hits
          .map((h) => `<source title="${h.title.replace(/"/g, "'")}" page="${h.path}">\n${h.snippet}\n${h.body.slice(0, 1500)}\n</source>`)
          .join("\n");
        const apiMessages: Anthropic.Beta.BetaMessageParam[] = messages.map((m, i) =>
          i === messages.length - 1 && context
            ? { role: "user", content: `<bealthy_sources>\n${context}\n</bealthy_sources>\n\n${m.content}` }
            : { role: m.role, content: m.content },
        );

        const ai = getClient().beta.messages.stream(
          {
            model: MODEL,
            // Answers are deliberately short; this cap also bounds cost on a public endpoint.
            max_tokens: 8000,
            output_config: { effort: "medium" },
            betas: ["server-side-fallback-2026-07-01"],
            fallbacks: "default",
            system: [{ type: "text", text: systemPrompt(lang), cache_control: { type: "ephemeral" } }],
            messages: apiMessages,
          },
          { signal: req.signal },
        );
        for await (const event of ai) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") send({ type: "text", text: event.delta.text });
        }
        const final = await ai.finalMessage();
        if (final.stop_reason === "refusal") send({ type: "error", code: "refusal" });
        send({ type: "done" });
      } catch (err) {
        if (req.signal.aborted) return;
        if (err instanceof Anthropic.RateLimitError) send({ type: "error", code: "rate" });
        else {
          if (err instanceof Anthropic.APIError) console.error("assistant: API error", err.status);
          else console.error("assistant: unexpected error", err instanceof Error ? err.name : "unknown");
          send({ type: "error", code: "unavailable" });
        }
        send({ type: "done" });
      } finally {
        try {
          controller.close();
        } catch {
          /* already closed by an aborted request */
        }
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}
