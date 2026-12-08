"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, BookOpen, Bot, ClipboardList, Compass, Info, Lock, RotateCcw, ShieldCheck, Sparkles, Square, Waypoints } from "lucide-react";
import { useI18n } from "@/components/providers/i18n";
import { useIntegrations } from "@/components/providers/integrations";
import { useToast } from "@/components/providers/toast";
import { CrisisBox } from "@/components/content/crisis-box";
import { MeshPanel } from "@/components/ui/mesh";
import { Badge } from "@/components/ui/primitives";
import { cn, uid } from "@/lib/utils";
import { isCrisisText } from "@/config/crisis";
import { isStaticExport } from "@/lib/supabase/config";
import { demoAnswer, relevantHits, toSources } from "@/lib/assistant/demo";

type Source = { title: string; path: string; kind: "topics" | "articles" | "tests" | "specialists" | "pages" };
type Msg = { id: string; role: "user" | "assistant"; content: string; sources?: Source[]; crisis?: boolean; error?: string };
type Event =
  | { type: "meta"; mode: "ai" | "demo"; sources: Source[] }
  | { type: "crisis" }
  | { type: "text"; text: string }
  | { type: "error"; code: "refusal" | "rate" | "unavailable" }
  | { type: "done" };

const MAX = 2000;
const kindIcon = { topics: Waypoints, articles: BookOpen, tests: ClipboardList, specialists: Compass, pages: Compass } as const;

/** Minimal, safe renderer for the assistant's light markdown: paragraphs, "- " lists and **bold**. */
function Rich({ text }: { text: string }) {
  const inline = (s: string) =>
    s.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
      part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>,
    );
  return (
    <>
      {text.split(/\n{2,}/).map((block, i) => {
        const lines = block.split("\n");
        if (lines.every((l) => /^\s*[-•]\s+/.test(l)))
          return (
            <ul key={i} className="my-2 list-disc space-y-1 pl-5">
              {lines.map((l, k) => (
                <li key={k}>{inline(l.replace(/^\s*[-•]\s+/, ""))}</li>
              ))}
            </ul>
          );
        return (
          <p key={i} className="my-2 first:mt-0 last:mb-0">
            {lines.map((l, k) => (
              <Fragment key={k}>
                {k > 0 && <br />}
                {/^\s*[-•]\s+/.test(l) ? <>• {inline(l.replace(/^\s*[-•]\s+/, ""))}</> : inline(l)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </>
  );
}

export function AssistantChat() {
  const { t, lang, href } = useI18n();
  const a = t.assistant;
  const integrations = useIntegrations();
  const toast = useToast();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const mode = integrations.ai ? "ai" : "demo";

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const patch = (id: string, fn: (m: Msg) => Msg) => setMessages((prev) => prev.map((m) => (m.id === id ? fn(m) : m)));

  async function send(raw: string) {
    const q = raw.trim();
    if (!q || busy) return;
    if (q.length > MAX) {
      toast(a.tooLong);
      return;
    }
    const history = [...messages.filter((m) => !m.error && m.content), { role: "user" as const, content: q }]
      .map(({ role, content }) => ({ role, content }))
      .slice(-20);
    while (history.length && history[0].role !== "user") history.shift();

    const aid = uid();
    setMessages((prev) => [...prev, { id: uid(), role: "user", content: q }, { id: aid, role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const errorText = { refusal: a.refusal, rate: a.rateLimited, unavailable: a.unavailable };
    try {
      if (isStaticExport) {
        // Static host (GitHub Pages): no server, so answer in the browser from the site's own content.
        if (isCrisisText(q)) {
          patch(aid, (m) => ({ ...m, crisis: true, content: a.crisisReply }));
          return;
        }
        const hits = relevantHits(q, lang);
        patch(aid, (m) => ({ ...m, sources: toSources(hits) }));
        for (const chunk of demoAnswer(hits, a).match(/[\s\S]{1,24}/g) ?? []) {
          if (ctrl.signal.aborted) return;
          patch(aid, (m) => ({ ...m, content: m.content + chunk }));
          await new Promise((r) => setTimeout(r, 18));
        }
        return;
      }
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang, messages: history }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) throw new Error("bad response");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        let nl: number;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (!line) continue;
          const e = JSON.parse(line) as Event;
          if (e.type === "meta") patch(aid, (m) => ({ ...m, sources: e.sources }));
          else if (e.type === "crisis") patch(aid, (m) => ({ ...m, crisis: true }));
          else if (e.type === "text") patch(aid, (m) => ({ ...m, content: m.content + e.text }));
          else if (e.type === "error") patch(aid, (m) => ({ ...m, error: errorText[e.code] }));
        }
      }
    } catch {
      if (!ctrl.signal.aborted) patch(aid, (m) => ({ ...m, error: a.error }));
    } finally {
      setBusy(false);
      abortRef.current = null;
      inputRef.current?.focus();
    }
  }

  const stop = () => abortRef.current?.abort();
  const clear = () => {
    stop();
    setMessages([]);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section aria-label={a.title} className="card flex h-[min(78svh,46rem)] min-h-[32rem] flex-col overflow-hidden p-0">
        <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="relative grid size-10 place-items-center rounded-2xl bg-accent text-on-accent shadow-[0_8px_24px_-8px_var(--accent)]">
              <Bot className="size-5" aria-hidden />
              <span className={cn("absolute -bottom-0.5 -right-0.5 size-3 rounded-full ring-2 ring-[var(--bg)]", mode === "ai" ? "bg-[#12977a]" : "bg-warning")} aria-hidden />
            </span>
            <div>
              <p className="whitespace-nowrap font-heading font-bold leading-tight">{a.name}</p>
              <p className="text-xs text-muted">{mode === "ai" ? a.connected : t.common.demoMode}</p>
            </div>
          </div>
          {messages.length > 0 && (
            <button type="button" onClick={clear} aria-label={a.clear} className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-muted hover:bg-surface-2 hover:text-fg">
              <RotateCcw className="size-4" aria-hidden /> <span className="hidden sm:inline">{a.clear}</span>
            </button>
          )}
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6 md:px-6" aria-live="polite" aria-busy={busy}>
          {messages.length === 0 ? (
            <div className="mx-auto flex h-full max-w-lg flex-col items-center justify-center text-center">
              <MeshPanel className="grid size-20 place-items-center rounded-[1.75rem] shadow-[0_20px_50px_-20px_rgb(47_111_228/0.8)]">
                <Sparkles className="size-9" aria-hidden />
              </MeshPanel>
              <h2 className="mt-6 font-heading text-2xl font-bold">{a.emptyTitle}</h2>
              <p className="mt-2 text-sm text-muted">{a.identity}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {a.suggestions.map((s, i) => (
                  <motion.button
                    key={s}
                    type="button"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.06 }}
                    onClick={() => send(s)}
                    className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium transition-colors hover:border-accent/60 hover:text-accent"
                  >
                    {s}
                  </motion.button>
                ))}
              </div>
            </div>
          ) : (
            <ol className="flex flex-col gap-5">
              <AnimatePresence initial={false}>
                {messages.map((m) => (
                  <motion.li
                    key={m.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className={cn("flex gap-3", m.role === "user" ? "justify-end" : "justify-start")}
                  >
                    {m.role === "assistant" && (
                      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent" aria-hidden>
                        <Bot className="size-4" />
                      </span>
                    )}
                    <div className={cn("flex max-w-[min(36rem,85%)] flex-col gap-2", m.role === "user" && "items-end")}>
                      <span className="sr-only">{m.role === "user" ? a.you : a.name}:</span>
                      {m.role === "user" ? (
                        <p className="whitespace-pre-wrap rounded-2xl rounded-br-md bg-accent px-4 py-2.5 text-[0.95rem] leading-relaxed text-on-accent">{m.content}</p>
                      ) : (
                        <>
                          {(m.content || !m.error) && (
                            <div className="rounded-2xl rounded-bl-md bg-surface-2 px-4 py-3 text-[0.95rem] leading-relaxed">
                              {m.content ? (
                                <Rich text={m.content} />
                              ) : (
                                <span className="inline-flex items-center gap-2 text-sm text-muted">
                                  <span className="flex gap-1" aria-hidden>
                                    {[0, 1, 2].map((d) => (
                                      <motion.span
                                        key={d}
                                        className="size-1.5 rounded-full bg-accent"
                                        animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                                        transition={{ duration: 0.9, repeat: Infinity, delay: d * 0.15 }}
                                      />
                                    ))}
                                  </span>
                                  {a.thinking}
                                </span>
                              )}
                            </div>
                          )}
                          {m.error && <p className="rounded-2xl border border-danger/30 bg-danger/10 px-4 py-2.5 text-sm">{m.error}</p>}
                          {m.crisis && <CrisisBox t={t} />}
                          {!!m.sources?.length && m.content && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-xs font-semibold text-subtle">{a.sources}:</span>
                              {m.sources.map((s) => {
                                const Icon = kindIcon[s.kind];
                                return (
                                  <Link
                                    key={s.path}
                                    href={href(s.path)}
                                    className="inline-flex max-w-full items-center gap-1.5 truncate rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium hover:border-accent/60 hover:text-accent"
                                  >
                                    <Icon className="size-3.5 shrink-0" aria-hidden />
                                    <span className="truncate">{s.title}</span>
                                  </Link>
                                );
                              })}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ol>
          )}
        </div>

        <form
          className="border-t border-line p-3 md:p-4"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <div className="flex items-end gap-2 rounded-2xl border border-line bg-surface px-3 py-2 focus-within:border-accent/60 focus-within:ring-4 focus-within:ring-accent/10">
            <label htmlFor="assistant-input" className="sr-only">
              {a.placeholder}
            </label>
            <textarea
              id="assistant-input"
              ref={inputRef}
              rows={1}
              value={input}
              maxLength={MAX + 200}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send(input);
                }
              }}
              placeholder={a.placeholder}
              className="max-h-40 min-h-10 flex-1 resize-none bg-transparent py-2 text-[0.95rem] outline-none [field-sizing:content] placeholder:text-subtle"
            />
            {busy ? (
              <button type="button" onClick={stop} aria-label={a.stop} className="grid size-10 shrink-0 place-items-center rounded-xl bg-fg text-bg transition-transform active:scale-95">
                <Square className="size-4 fill-current" aria-hidden />
              </button>
            ) : (
              <button
                type="submit"
                aria-label={a.send}
                disabled={!input.trim()}
                className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-on-accent transition-transform active:scale-95 disabled:opacity-40"
              >
                <ArrowUp className="size-5" aria-hidden />
              </button>
            )}
          </div>
          <div className="mt-2 flex items-center justify-between gap-3 px-1 text-xs text-subtle">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="size-3.5" aria-hidden /> {a.notSaved}
            </span>
            {input.length > MAX - 200 && <span className={cn("tabular-nums", input.length > MAX && "text-danger")}>{input.length}/{MAX}</span>}
          </div>
        </form>
      </section>

      <aside className="flex flex-col gap-4">
        <div className="card p-6">
          <h2 className="flex items-start gap-2 font-heading text-base font-bold leading-snug">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden /> {a.identity}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{a.limits}</p>
        </div>
        <div className="card p-6">
          <Badge tone={mode === "ai" ? "mint" : "warning"}>{mode === "ai" ? a.connected : t.common.demoMode}</Badge>
          <p className="mt-3 flex gap-2 text-sm leading-relaxed text-muted">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            {mode === "ai" ? a.text : a.demoMode}
          </p>
        </div>
        <Link href={href("/specialists")} className="card group flex items-center gap-3 p-5 transition-shadow hover:shadow-[var(--glow)]">
          <span className="grid size-10 place-items-center rounded-xl bg-accent/10 text-accent">
            <Compass className="size-5" aria-hidden />
          </span>
          <span className="text-sm font-semibold group-hover:text-accent">{t.nav.specialists}</span>
        </Link>
      </aside>
    </div>
  );
}
