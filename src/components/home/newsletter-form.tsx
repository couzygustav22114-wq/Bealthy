"use client";
import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useI18n } from "@/components/providers/i18n";
import { Button } from "@/components/ui/button";
import { newsletterSchema } from "@/lib/validation/schemas";
import { cn } from "@/lib/utils";
import { isStaticExport } from "@/lib/supabase/config";

const schema = newsletterSchema.pick({ email: true, consent: true });
type Values = z.infer<typeof schema>;

export function NewsletterForm({ compact }: { compact?: boolean }) {
  const { t, lang, href } = useI18n();
  const [done, setDone] = useState<null | { delivered: boolean }>(null);
  const [serverError, setServerError] = useState(false);
  const { register, handleSubmit, formState } = useForm<Values>({ resolver: zodResolver(schema) });

  const onSubmit = async (v: Values) => {
    setServerError(false);
    if (isStaticExport) return setDone({ delivered: false });
    const res = await fetch("/api/newsletter", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...v, lang }) });
    if (!res.ok) return setServerError(true);
    setDone(await res.json());
  };

  if (done)
    return (
      <div role="status" className="flex gap-2 rounded-xl border border-accent-2/30 bg-accent-2/5 p-3 text-sm">
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent-2" aria-hidden />
        <div>
          <p className="font-medium">{t.newsletter.success}</p>
          {!done.delivered && <p className="mt-1 text-xs text-muted">{t.newsletter.demoNote}</p>}
        </div>
      </div>
    );

  const id = compact ? "nl-footer" : "nl-main";
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="w-full">
      <div className={cn("flex gap-2", compact ? "flex-col sm:flex-row" : "flex-col sm:flex-row")}>
        <label htmlFor={`${id}-email`} className="sr-only">
          {t.newsletter.placeholder}
        </label>
        <input
          id={`${id}-email`}
          type="email"
          autoComplete="email"
          placeholder={t.newsletter.placeholder}
          aria-invalid={!!formState.errors.email}
          aria-describedby={formState.errors.email ? `${id}-err` : undefined}
          className="h-11 min-w-0 flex-1 rounded-full border border-line bg-bg px-4 text-sm outline-none transition-colors placeholder:text-subtle focus:border-accent"
          {...register("email")}
        />
        <Button type="submit" size="md" loading={formState.isSubmitting}>
          {t.newsletter.button} <ArrowRight className="size-4" aria-hidden />
        </Button>
      </div>
      {formState.errors.email && (
        <p id={`${id}-err`} className="mt-2 text-xs text-danger">
          {t.auth.errors.email}
        </p>
      )}
      <label className="mt-3 flex items-start gap-2 text-xs text-muted">
        <input type="checkbox" className="mt-0.5 accent-[var(--accent)]" {...register("consent")} />
        <span>
          {t.newsletter.consent}{" "}
          <Link href={href("/legal/privacy")} className="underline underline-offset-2 hover:text-accent">
            {t.nav.privacy}
          </Link>
        </span>
      </label>
      {formState.errors.consent && <p className="mt-1 text-xs text-danger">{t.auth.errors.terms}</p>}
      {serverError && <p className="mt-1 text-xs text-danger">{t.common.errorBody}</p>}
    </form>
  );
}
