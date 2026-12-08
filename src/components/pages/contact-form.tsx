"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Info, Lock, Send } from "lucide-react";
import { useI18n } from "@/components/providers/i18n";
import { useAuth } from "@/components/providers/auth";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { isStaticExport } from "@/lib/supabase/config";
import { contactSchema } from "@/lib/validation/schemas";

type Values = z.infer<typeof contactSchema>;

export function ContactForm() {
  const { t, lang } = useI18n();
  const c = t.contact;
  const { user } = useAuth();
  const [done, setDone] = useState<null | { delivered: boolean }>(null);
  const [serverError, setServerError] = useState(false);
  const [website, setWebsite] = useState("");
  const { register, handleSubmit, formState, reset, setValue, getValues } = useForm<Values>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: c.topics[0], message: "" },
  });
  const e = formState.errors;

  // ?topic=N preselects a subject (e.g. links from "Become a specialist" or the privacy policy)
  useEffect(() => {
    const n = Number(new URLSearchParams(window.location.search).get("topic"));
    if (Number.isInteger(n) && c.topics[n]) setValue("subject", c.topics[n]);
  }, [c.topics, setValue]);
  // prefill from the signed-in account without overwriting what the user typed
  useEffect(() => {
    if (!user) return;
    if (!getValues("name")) setValue("name", user.name);
    if (!getValues("email")) setValue("email", user.email);
  }, [user, getValues, setValue]);

  const onSubmit = async (v: Values) => {
    setServerError(false);
    // Static host (GitHub Pages): there is no server to receive the message, so show the honest demo result.
    if (isStaticExport) return setDone({ delivered: false });
    const res = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...v, lang, website }) }).catch(() => null);
    if (!res?.ok) return setServerError(true);
    setDone(await res.json());
  };

  return (
    <div className="card relative self-start overflow-hidden p-6 md:p-8">
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center py-10 text-center" role="status">
            <span className={`grid size-16 place-items-center rounded-full ${done.delivered ? "bg-accent-2/15 text-accent-2" : "bg-warning/15 text-warning"}`}>
              {done.delivered ? <CheckCircle2 className="size-8" aria-hidden /> : <Info className="size-8" aria-hidden />}
            </span>
            <p className="mt-5 max-w-md text-lg font-semibold">{done.delivered ? c.sent : c.sentDemo}</p>
            <Button
              variant="secondary"
              className="mt-6"
              onClick={() => {
                reset();
                setDone(null);
              }}
            >
              {c.sendAnother}
            </Button>
          </motion.div>
        ) : (
          <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5 sm:grid-cols-2">
            <Field id="ct-name" label={c.name} required error={e.name && c.errors.name}>
              <Input id="ct-name" autoComplete="name" invalid={!!e.name} {...register("name")} />
            </Field>
            <Field id="ct-email" label={c.email} required error={e.email && c.errors.email}>
              <Input id="ct-email" type="email" autoComplete="email" invalid={!!e.email} {...register("email")} />
            </Field>
            <Field id="ct-subject" label={c.subject} className="sm:col-span-2">
              <Select id="ct-subject" {...register("subject")}>
                {c.topics.map((x) => (
                  <option key={x} value={x}>
                    {x}
                  </option>
                ))}
              </Select>
            </Field>
            <Field id="ct-message" label={c.message} required error={e.message && c.errors.message} className="sm:col-span-2">
              <Textarea id="ct-message" rows={6} maxLength={4000} invalid={!!e.message} {...register("message")} />
            </Field>
            {/* honeypot */}
            <div className="absolute -left-[9999px] size-px overflow-hidden" aria-hidden>
              <label htmlFor="ct-website">Website</label>
              <input id="ct-website" tabIndex={-1} autoComplete="off" value={website} onChange={(ev) => setWebsite(ev.target.value)} />
            </div>
            <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-2 text-xs text-subtle">
                <Lock className="size-3.5 shrink-0" aria-hidden /> {c.privacyNote}
              </p>
              <Button type="submit" size="lg" loading={formState.isSubmitting}>
                <Send className="size-4" aria-hidden /> {c.send}
              </Button>
            </div>
            {serverError && (
              <p role="alert" className="text-sm text-danger sm:col-span-2">
                {t.common.errorBody}
              </p>
            )}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
