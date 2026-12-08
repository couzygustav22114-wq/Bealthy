"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { EyeOff, Flag, MessageCircle, Pin, Plus, Send, ShieldCheck, UserRound, X } from "lucide-react";
import { useI18n } from "@/components/providers/i18n";
import { useAuth } from "@/components/providers/auth";
import { useIntegrations } from "@/components/providers/integrations";
import { useToast } from "@/components/providers/toast";
import { CrisisBox } from "@/components/content/crisis-box";
import { Badge, DemoBadge, Notice } from "@/components/ui/primitives";
import { Button, buttonClass } from "@/components/ui/button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form";
import { isCrisisText } from "@/config/crisis";
import { formatDate, type L } from "@/lib/i18n/config";
import {
  addPost,
  addReply,
  containsPersonalInfo,
  ensureSeeded,
  report,
  useCommunityPosts,
  type CategoryKey,
  type CommunityPost,
  type Text,
} from "@/lib/store/community";
import { cn } from "@/lib/utils";

const CATS: CategoryKey[] = ["study", "stress", "sleep", "neuro", "habits", "general"];

function useText() {
  const { lang } = useI18n();
  return (x: Text) => (typeof x === "string" ? x : ((x as L)[lang] ?? (x as L).en));
}

export function Community() {
  const { t, href } = useI18n();
  const c = t.community;
  const { user } = useAuth();
  const integrations = useIntegrations();
  const [posts, , hydrated] = useCommunityPosts();
  const [cat, setCat] = useState<CategoryKey | "all">("all");
  const [composing, setComposing] = useState(false);
  const [crisisShown, setCrisisShown] = useState(false);

  useEffect(() => {
    ensureSeeded();
  }, []);

  const catLabel = (k: CategoryKey) => (k === "general" ? c.general : c.categories[k]);
  const visible = posts
    .filter((p) => !p.hidden || (user && p.userId === user.id))
    .filter((p) => cat === "all" || p.category === cat)
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section aria-labelledby="discussions-h" className="flex min-w-0 flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="discussions-h" className="font-heading text-2xl font-bold">
            {c.discussions}
          </h2>
          {user ? (
            <Button onClick={() => setComposing((v) => !v)} aria-expanded={composing}>
              {composing ? <X className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
              {composing ? c.cancel : c.newPost}
            </Button>
          ) : (
            <Link href={href("/login?next=" + encodeURIComponent(href("/services/community")))} className={buttonClass("secondary")}>
              {t.nav.login}
            </Link>
          )}
        </div>

        <div role="tablist" aria-label={c.category} className="flex flex-wrap gap-1.5">
          {(["all", ...CATS] as const).map((k) => (
            <button
              key={k}
              role="tab"
              type="button"
              aria-selected={cat === k}
              onClick={() => setCat(k)}
              className={cn("relative rounded-full px-4 py-1.5 text-sm font-semibold transition-colors", cat === k ? "text-on-accent" : "border border-line bg-surface text-muted hover:text-fg")}
            >
              {cat === k && <motion.span layoutId="community-cat" className="absolute inset-0 rounded-full bg-accent" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
              <span className="relative">{k === "all" ? c.categories.all : catLabel(k)}</span>
            </button>
          ))}
        </div>

        <AnimatePresence initial={false}>
          {crisisShown && (
            <motion.div key="crisis" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
              <div className="flex flex-col gap-3">
                <Notice tone="danger">{c.hiddenCrisis}</Notice>
                <CrisisBox t={t} />
              </div>
            </motion.div>
          )}
          {composing && user && (
            <motion.div key="compose" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
              <Composer
                defaultCategory={cat === "all" ? "study" : cat}
                onDone={(flagged) => {
                  setComposing(false);
                  setCrisisShown(flagged);
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {!user && <p className="text-sm text-muted">{c.loginToPost}</p>}

        {hydrated && visible.length === 0 ? (
          <p className="grid h-40 place-items-center rounded-2xl border border-dashed border-line text-sm text-muted">{c.noPosts}</p>
        ) : (
          <ul className="flex flex-col gap-4">
            <AnimatePresence initial={false}>
              {visible.map((p) => (
                <motion.li key={p.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  <PostCard post={p} catLabel={catLabel(p.category)} onCrisis={() => setCrisisShown(true)} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </section>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
        <div className="card p-6">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold">
            <ShieldCheck className="size-5 text-accent" aria-hidden /> {c.rules}
          </h2>
          <ol className="mt-4 flex flex-col gap-3 text-sm">
            {c.rulesList.map((r, i) => (
              <li key={i} className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent/10 text-xs font-bold text-accent">{i + 1}</span>
                <span className="leading-relaxed text-muted">{r}</span>
              </li>
            ))}
          </ol>
          <p className="mt-4 border-t border-line pt-4 text-xs text-subtle">{c.moderated}</p>
        </div>
        {!integrations.userDataInDb && <Notice>{c.demoNote}</Notice>}
      </aside>
    </div>
  );
}

function Composer({ defaultCategory, onDone }: { defaultCategory: CategoryKey; onDone: (flagged: boolean) => void }) {
  const { t } = useI18n();
  const c = t.community;
  const { user } = useAuth();
  const toast = useToast();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<CategoryKey>(defaultCategory);
  const [anonymous, setAnonymous] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; body?: string; form?: string }>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const tt = title.trim();
    const bb = body.trim();
    const next: typeof errors = {};
    if (tt.length < 5 || tt.length > 120) next.title = c.titleError;
    if (bb.length < 10 || bb.length > 2000) next.body = c.bodyError;
    if (!next.title && !next.body && containsPersonalInfo(`${tt} ${bb}`)) next.form = c.piiBlocked;
    setErrors(next);
    if (Object.keys(next).length || !user) return;
    const flagged = isCrisisText(`${tt} ${bb}`);
    addPost({ title: tt, body: bb, category, author: anonymous ? null : user.name, userId: user.id, flagged: flagged ? "crisis" : undefined });
    if (!flagged) toast(c.published);
    onDone(flagged);
  };

  return (
    <form onSubmit={submit} noValidate className="card flex flex-col gap-4 p-6">
      <Field label={c.postTitle} id="c-title" error={errors.title}>
        <Input id="c-title" value={title} onChange={(e) => setTitle(e.target.value)} invalid={!!errors.title} maxLength={140} />
      </Field>
      <Field label={c.postBody} id="c-body" error={errors.body}>
        <Textarea id="c-body" rows={5} value={body} onChange={(e) => setBody(e.target.value)} invalid={!!errors.body} maxLength={2100} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={c.category} id="c-cat">
          <Select id="c-cat" value={category} onChange={(e) => setCategory(e.target.value as CategoryKey)}>
            {CATS.map((k) => (
              <option key={k} value={k}>
                {k === "general" ? c.general : c.categories[k]}
              </option>
            ))}
          </Select>
        </Field>
        <div className="flex items-end pb-2">
          <Checkbox label={c.anonymous} checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} />
        </div>
      </div>
      {errors.form && <Notice tone="danger">{errors.form}</Notice>}
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-subtle">{c.moderated}</p>
        <Button type="submit">
          <Send className="size-4" aria-hidden /> {c.post}
        </Button>
      </div>
    </form>
  );
}

function Avatar({ name, anonymous }: { name: string; anonymous: boolean }) {
  return (
    <span className={cn("grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold", anonymous ? "bg-surface-2 text-subtle" : "bg-accent/15 text-accent-strong")} aria-hidden>
      {anonymous ? <UserRound className="size-4" /> : name.trim().charAt(0).toUpperCase()}
    </span>
  );
}

function PostCard({ post, catLabel, onCrisis }: { post: CommunityPost; catLabel: string; onCrisis: () => void }) {
  const { t, lang } = useI18n();
  const c = t.community;
  const txt = useText();
  const { user } = useAuth();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [reply, setReply] = useState("");
  const [replyError, setReplyError] = useState<string | null>(null);
  const author = post.author == null ? c.anonymousName : txt(post.author);
  const replies = post.replies.filter((r) => !r.hidden || (user && r.userId === user.id));

  const doReport = (replyId?: string) => {
    toast(report(post.id, replyId) ? c.reported : c.alreadyReported);
  };
  const sendReply = (e: React.FormEvent) => {
    e.preventDefault();
    const b = reply.trim();
    if (!user) return;
    if (b.length < 2 || b.length > 2000) return setReplyError(c.bodyError);
    if (containsPersonalInfo(b)) return setReplyError(c.piiBlocked);
    const flagged = isCrisisText(b);
    addReply(post.id, { body: b, author: user.name, userId: user.id }, flagged);
    setReply("");
    setReplyError(null);
    if (flagged) onCrisis();
    else toast(c.replied);
  };

  return (
    <article className={cn("card p-5 md:p-6", post.pinned && "ring-1 ring-accent/30", post.hidden && "opacity-80")}>
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Avatar name={author} anonymous={post.author == null} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{author}</p>
          <p className="text-xs text-subtle">
            {formatDate(post.createdAt, lang)} · {catLabel}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {post.pinned && (
            <Badge tone="accent">
              <Pin className="size-3" aria-hidden /> {c.pinned}
            </Badge>
          )}
          {post.demo && <DemoBadge label={c.demoPost} />}
        </div>
      </header>
      <h3 className="mt-4 font-heading text-lg font-bold leading-snug">{txt(post.title)}</h3>
      <p className={cn("mt-2 whitespace-pre-line leading-relaxed text-muted", !open && "line-clamp-3")}>{txt(post.body)}</p>
      {post.hidden && (
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-warning/10 px-3 py-1 text-xs font-semibold text-warning">
          <EyeOff className="size-3.5" aria-hidden /> {post.flagged === "crisis" ? c.pending : c.hiddenByReports}
        </p>
      )}
      <footer className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-muted hover:bg-surface-2 hover:text-fg">
          <MessageCircle className="size-4" aria-hidden /> {replies.length} {c.replies}
        </button>
        {!post.pinned && post.userId !== user?.id && (
          <button type="button" onClick={() => doReport()} className="ml-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-subtle hover:bg-danger/10 hover:text-danger">
            <Flag className="size-3.5" aria-hidden /> {c.report}
          </button>
        )}
      </footer>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
            <ul className="mt-3 flex flex-col gap-3 border-l-2 border-accent/20 pl-4">
              {replies.map((r) => {
                const name = r.author == null ? c.anonymousName : txt(r.author);
                return (
                  <li key={r.id} className="rounded-2xl bg-surface-2 p-4">
                    <div className="flex items-center gap-2">
                      <Avatar name={name} anonymous={r.author == null} />
                      <p className="text-sm font-semibold">{name}</p>
                      <p className="text-xs text-subtle">· {formatDate(r.createdAt, lang)}</p>
                      {r.demo && <DemoBadge label={c.demoPost} />}
                      {r.userId !== user?.id && (
                        <button type="button" onClick={() => doReport(r.id)} aria-label={c.report} className="ml-auto grid size-8 place-items-center rounded-full text-subtle hover:bg-danger/10 hover:text-danger">
                          <Flag className="size-3.5" aria-hidden />
                        </button>
                      )}
                    </div>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{txt(r.body)}</p>
                    {r.hidden && <p className="mt-2 text-xs font-semibold text-warning">{c.pending}</p>}
                  </li>
                );
              })}
            </ul>
            {user && !post.pinned && (
              <form onSubmit={sendReply} className="mt-3 flex items-start gap-2 pl-4">
                <label htmlFor={`reply-${post.id}`} className="sr-only">
                  {c.reply}
                </label>
                <Input id={`reply-${post.id}`} value={reply} onChange={(e) => setReply(e.target.value)} placeholder={c.writeReply} invalid={!!replyError} className="flex-1" />
                <Button type="submit" size="md" variant="secondary">
                  {c.reply}
                </Button>
              </form>
            )}
            {replyError && <p className="mt-2 pl-4 text-sm text-danger">{replyError}</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
