"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { CheckCircle2, FileText, Paperclip, ShieldCheck, Upload } from "lucide-react";
import { specialties, type SpecialtyKey } from "@/content/specialists";
import { specialistApplicationSchema } from "@/lib/validation/schemas";
import { submitApplication, useApplications, type ApplicationStatus } from "@/lib/store/applications";
import { useI18n } from "@/components/providers/i18n";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form";
import { Badge, Notice } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

type In = z.input<typeof specialistApplicationSchema>;
type Out = z.output<typeof specialistApplicationSchema>;

export const statusTone: Record<ApplicationStatus, "warning" | "mint" | "danger"> = { pending: "warning", approved: "mint", rejected: "danger" };

export function ApplicationForm() {
  const { t, tr, lang, href } = useI18n();
  const b = t.becomeSpecialist;
  const [apps, , hydrated] = useApplications();
  const [done, setDone] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (done) top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [done]);
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<In, unknown, Out>({
    resolver: zodResolver(specialistApplicationSchema),
    defaultValues: { name: "", email: "", phone: "", profession: "", license: "", years: "", organization: "", languages: [lang], bio: "" },
  });
  const licenseFile = useWatch({ control, name: "licenseFile" }) as FileList | undefined;
  const diplomaFile = useWatch({ control, name: "diplomaFile" }) as FileList | undefined;
  const bio = useWatch({ control, name: "bio" }) ?? "";

  function onSubmit(v: Out) {
    submitApplication({
      name: v.name,
      email: v.email,
      phone: v.phone || undefined,
      profession: v.profession as SpecialtyKey,
      license: v.license,
      years: v.years,
      organization: v.organization || undefined,
      languages: v.languages,
      bio: v.bio || undefined,
      documents: [
        { kind: "license", name: v.licenseFile[0].name, size: v.licenseFile[0].size },
        { kind: "diploma", name: v.diplomaFile[0].name, size: v.diplomaFile[0].size },
      ],
    });
    reset();
    setDone(true);
  }

  const statusLabel: Record<ApplicationStatus, string> = { pending: t.admin.pending, approved: t.admin.approved, rejected: t.admin.rejected };

  return (
    <div ref={top} className="grid scroll-mt-28 content-start gap-6">
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="card flex flex-col items-center p-10 text-center">
            <motion.span initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }} className="grid size-16 place-items-center rounded-full bg-accent-2/15 text-accent-2">
              <CheckCircle2 className="size-8" aria-hidden />
            </motion.span>
            <h2 className="mt-5 font-heading text-2xl font-bold" role="status">
              {b.submitted}
            </h2>
            <p className="mt-2 max-w-md text-sm text-muted">{b.applied}</p>
            <Button className="mt-6" variant="secondary" onClick={() => setDone(false)}>
              {t.common.back}
            </Button>
          </motion.div>
        ) : (
          <motion.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={handleSubmit(onSubmit)} noValidate className="card grid gap-6 p-6 sm:p-8">
            <h2 className="font-heading text-xl font-bold">{b.form}</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="a-name" label={b.fullName} required error={errors.name && b.errors.name}>
                <Input id="a-name" autoComplete="name" invalid={!!errors.name} {...register("name")} />
              </Field>
              <Field id="a-email" label={b.email} required error={errors.email && b.errors.email}>
                <Input id="a-email" type="email" autoComplete="email" invalid={!!errors.email} {...register("email")} />
              </Field>
              <Field id="a-phone" label={b.phone} hint={t.common.optional} error={errors.phone && t.booking.errors.phone}>
                <Input id="a-phone" type="tel" autoComplete="tel" invalid={!!errors.phone} {...register("phone")} />
              </Field>
              <Field id="a-org" label={b.organization} hint={t.common.optional}>
                <Input id="a-org" autoComplete="organization" {...register("organization")} />
              </Field>
              <Field id="a-prof" label={b.profession} required error={errors.profession && b.errors.profession}>
                <Select id="a-prof" invalid={!!errors.profession} {...register("profession")}>
                  <option value="">{b.choose}</option>
                  {(Object.keys(specialties) as SpecialtyKey[]).map((k) => (
                    <option key={k} value={k}>
                      {tr(specialties[k])}
                    </option>
                  ))}
                </Select>
              </Field>
              <div className="grid grid-cols-[1fr_8rem] gap-4">
                <Field id="a-license" label={b.license} required error={errors.license && b.errors.license}>
                  <Input id="a-license" invalid={!!errors.license} {...register("license")} />
                </Field>
                <Field id="a-years" label={b.years} required error={errors.years && b.errors.years}>
                  <Input id="a-years" type="number" min={0} max={60} inputMode="numeric" invalid={!!errors.years} {...register("years")} />
                </Field>
              </div>
            </div>

            <fieldset>
              <legend className="mb-2 text-sm font-medium">{b.languages}</legend>
              <div className="flex gap-3">
                {(["mn", "en"] as const).map((l) => (
                  <label key={l} className="flex cursor-pointer items-center gap-2 rounded-full border border-line px-4 py-2 text-sm has-[:checked]:border-accent has-[:checked]:bg-accent/8 has-[:checked]:text-accent">
                    <input type="checkbox" value={l} className="size-4 accent-[var(--accent)]" {...register("languages")} />
                    {l === "mn" ? "Монгол" : "English"}
                  </label>
                ))}
              </div>
            </fieldset>

            <Field id="a-bio" label={b.bio} hint={`${t.common.optional} · ${bio.length}/600`}>
              <Textarea id="a-bio" maxLength={600} placeholder={b.bioPlaceholder} {...register("bio")} />
            </Field>

            <fieldset className="grid gap-3">
              <legend className="mb-2 text-sm font-medium">{b.documents}</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                <FileDrop id="a-license-file" label={b.licenseFile} file={licenseFile?.[0]} error={errors.licenseFile && b.errors.file} reg={register("licenseFile")} />
                <FileDrop id="a-diploma-file" label={b.diplomaFile} file={diplomaFile?.[0]} error={errors.diplomaFile && b.errors.file} reg={register("diplomaFile")} />
              </div>
              <p className="text-xs text-subtle">{b.uploadNote}</p>
            </fieldset>

            <Checkbox
              id="a-accuracy"
              label={
                <>
                  {b.accuracy}{" "}
                  <Link href={href("/legal/terms")} className="text-accent underline underline-offset-2">
                    {t.nav.terms}
                  </Link>
                </>
              }
              error={errors.accuracy && b.errors.accuracy}
              {...register("accuracy")}
            />
            <div className="flex justify-end">
              <Button type="submit" size="lg" loading={isSubmitting}>
                <ShieldCheck className="size-4" aria-hidden /> {b.apply}
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {hydrated && apps.length > 0 && (
        <div className="card p-6">
          <h3 className="font-heading font-semibold">{b.myApplications}</h3>
          <ul className="mt-4 divide-y divide-line">
            {apps.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                <FileText className="size-4 text-accent" aria-hidden />
                <span className="font-medium">{tr(specialties[a.profession])}</span>
                <span className="text-muted">{formatDate(a.createdAt, lang)}</span>
                <Badge tone={statusTone[a.status]} className="ml-auto">
                  {statusLabel[a.status]}
                </Badge>
              </li>
            ))}
          </ul>
          <Notice className="mt-4">{t.common.localOnly}</Notice>
        </div>
      )}
    </div>
  );
}

function FileDrop({
  id,
  label,
  file,
  error,
  reg,
}: {
  id: string;
  label: string;
  file?: File;
  error?: string;
  reg: ReturnType<ReturnType<typeof useForm<In, unknown, Out>>["register"]>;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className={cn(
          "flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed p-4 transition-colors hover:border-accent hover:bg-accent/5",
          error ? "border-danger" : file ? "border-accent-2 bg-accent-2/5" : "border-line",
        )}
      >
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", file ? "bg-accent-2/15 text-accent-2" : "bg-surface-2 text-accent")}>
          {file ? <Paperclip className="size-4" aria-hidden /> : <Upload className="size-4" aria-hidden />}
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-medium">{label}</span>
          <span className="block truncate text-xs text-muted">{file ? `${file.name} · ${Math.max(1, Math.round(file.size / 1024))} KB` : "PDF, JPG, PNG · ≤ 10 MB"}</span>
        </span>
        <input id={id} type="file" accept="application/pdf,image/jpeg,image/png,image/webp" className="sr-only" aria-invalid={!!error || undefined} {...reg} />
      </label>
      {error && (
        <p role="alert" className="mt-1 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
