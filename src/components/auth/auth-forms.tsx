"use client";
/**
 * Login / register / password reset.
 * Supabase Auth when configured; otherwise a clearly labeled local demo session (see providers/auth.tsx).
 */
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { Eye, EyeOff, FlaskConical, KeyRound, LogIn, ShieldCheck, UserPlus } from "lucide-react";
import { useAuth, type Role } from "@/components/providers/auth";
import { useI18n } from "@/components/providers/i18n";
import { useToast } from "@/components/providers/toast";
import { loginSchema, registerSchema } from "@/lib/validation/schemas";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { basePath } from "@/lib/supabase/config";
import { Checkbox, Field, Input } from "@/components/ui/form";
import { Notice } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useNow } from "@/lib/use-now";

const ROLES: Role[] = ["user", "specialist", "admin"];

/** Only allow redirects back into this site's localized routes. */
function safeNext(next: string | null, lang: string) {
  if (next && next.startsWith(`/${lang}/`) && !next.startsWith("//")) return next;
  return `/${lang}/dashboard`;
}

function PasswordInput({ id, invalid, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  const { t } = useI18n();
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input id={id} type={show ? "text" : "password"} invalid={invalid} className="pr-12" {...rest} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? t.auth.hidePassword : t.auth.showPassword}
        aria-pressed={show}
        className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-subtle hover:bg-surface-2 hover:text-fg"
      >
        {show ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
      </button>
    </div>
  );
}

function strengthOf(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  return Math.max(0, Math.min(3, s - 1));
}

function StrengthMeter({ value }: { value: string }) {
  const { t } = useI18n();
  if (!value) return null;
  const s = strengthOf(value);
  const colors = ["bg-danger", "bg-warning", "bg-accent", "bg-accent-2"];
  return (
    <div className="mt-2 flex items-center gap-3" aria-live="polite">
      <div className="flex flex-1 gap-1">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={cn("h-1 flex-1 rounded-full transition-colors", i <= s ? colors[s] : "bg-line")} />
        ))}
      </div>
      <span className="text-xs text-muted">{t.auth.strength[s]}</span>
    </div>
  );
}

function DemoRolePicker({ value, onChange }: { value: Role; onChange: (r: Role) => void }) {
  const { t } = useI18n();
  return (
    <fieldset className="rounded-xl border border-warning/30 bg-warning/5 p-4">
      <legend className="flex items-center gap-1.5 px-1 text-sm font-medium">
        <FlaskConical className="size-3.5 text-warning" aria-hidden /> {t.auth.demoRole}
      </legend>
      <div role="radiogroup" className="mt-1 grid grid-cols-3 gap-1 rounded-full bg-surface-2 p-1">
        {ROLES.map((r) => (
          <button
            key={r}
            type="button"
            role="radio"
            aria-checked={value === r}
            onClick={() => onChange(r)}
            className={cn("relative rounded-full px-2 py-1.5 text-xs font-medium sm:text-sm", value === r ? "text-on-accent" : "text-muted hover:text-fg")}
          >
            {value === r && <motion.span layoutId="demo-role" className="absolute inset-0 rounded-full bg-accent" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
            <span className="relative">{t.auth.roles[r]}</span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">{t.auth.demoRoleHint}</p>
    </fieldset>
  );
}

export function LoginForm() {
  const { t, lang, href } = useI18n();
  const { login, demo } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const sp = useSearchParams();
  const [role, setRole] = useState<Role>("user");
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof loginSchema>, unknown, z.output<typeof loginSchema>>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  async function onSubmit(v: z.output<typeof loginSchema>) {
    setError(null);
    const res = await login(v.email, v.password, role);
    if (!res.ok) return setError(t.auth.errors.invalid);
    toast(t.auth.loggedIn);
    router.push(role === "admin" && demo && !sp.get("next") ? href("/admin") : safeNext(sp.get("next"), lang));
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      {mode === "forgot" ? (
        <motion.div key="forgot" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }}>
          <ForgotPassword defaultEmail={getValues("email")} onBack={() => setMode("login")} />
        </motion.div>
      ) : (
        <motion.form
          key="login"
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="grid gap-5"
        >
          <header>
            <h1 className="font-heading text-3xl font-bold">{t.auth.loginTitle}</h1>
            <p className="mt-2 text-sm text-muted">
              {t.auth.noAccount}{" "}
              <Link href={`${href("/register")}${sp.get("next") ? `?next=${encodeURIComponent(sp.get("next")!)}` : ""}`} className="font-medium text-accent hover:underline">
                {t.nav.register}
              </Link>
            </p>
          </header>
          {demo && (
            <Notice tone="warning" icon={<FlaskConical className="size-4 text-warning" aria-hidden />}>
              {t.auth.demoNote}
            </Notice>
          )}
          {error && (
            <Notice tone="danger" className="text-danger">
              {error}
            </Notice>
          )}
          <Field id="l-email" label={t.auth.email} required error={errors.email && t.auth.errors.email}>
            <Input id="l-email" type="email" autoComplete="email" invalid={!!errors.email} {...register("email")} />
          </Field>
          <Field id="l-password" label={t.auth.password} required error={errors.password && t.auth.errors.password}>
            <PasswordInput id="l-password" autoComplete="current-password" invalid={!!errors.password} {...register("password")} />
          </Field>
          <button type="button" onClick={() => setMode("forgot")} className="-mt-2 justify-self-end text-sm text-accent hover:underline">
            {t.auth.forgot}
          </button>
          {demo && <DemoRolePicker value={role} onChange={setRole} />}
          <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
            <LogIn className="size-4" aria-hidden /> {t.auth.submitLogin}
          </Button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}

function ForgotPassword({ defaultEmail, onBack }: { defaultEmail: string; onBack: () => void }) {
  const { t, lang } = useI18n();
  const { demo } = useAuth();
  const [email, setEmail] = useState(defaultEmail);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [invalid, setInvalid] = useState(false);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setInvalid(true);
    setInvalid(false);
    const sb = getSupabaseBrowser();
    if (!sb) return;
    setState("sending");
    await sb.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}${basePath}/${lang}/login` });
    // Same message whether or not the account exists (no account enumeration).
    setState("sent");
  }

  return (
    <form onSubmit={send} noValidate className="grid gap-5">
      <header>
        <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-accent/10 text-accent">
          <KeyRound className="size-5" aria-hidden />
        </span>
        <h1 className="font-heading text-3xl font-bold">{t.auth.forgotTitle}</h1>
        <p className="mt-2 text-sm text-muted">{t.auth.forgotText}</p>
      </header>
      {demo ? (
        <Notice tone="warning" icon={<FlaskConical className="size-4 text-warning" aria-hidden />}>
          {t.auth.forgotDemo}
        </Notice>
      ) : state === "sent" ? (
        <Notice icon={<ShieldCheck className="size-4 text-accent" aria-hidden />}>{t.auth.resetSent}</Notice>
      ) : (
        <>
          <Field id="f-email" label={t.auth.email} required error={invalid ? t.auth.errors.email : undefined}>
            <Input id="f-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} invalid={invalid} />
          </Field>
          <Button type="submit" size="lg" loading={state === "sending"} className="w-full">
            {t.auth.sendReset}
          </Button>
        </>
      )}
      <Button type="button" variant="ghost" onClick={onBack}>
        {t.common.back}
      </Button>
    </form>
  );
}

export function RegisterForm() {
  const { t, lang, href } = useI18n();
  const { register: signUp, demo } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const sp = useSearchParams();
  const [role, setRole] = useState<Role>("user");
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof registerSchema>, unknown, z.output<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", birthYear: "" },
  });
  const pw = useWatch({ control, name: "password" }) ?? "";
  const by = Number(useWatch({ control, name: "birthYear" }));
  const now = useNow();
  const year = now ? new Date(now).getFullYear() : 2026;
  const minor = by >= 1900 && by <= year && year - by < 16;

  async function onSubmit(v: z.output<typeof registerSchema>) {
    setError(null);
    const res = await signUp({ name: v.name, email: v.email, password: v.password, birthYear: v.birthYear, guardianConsent: v.guardian === true, demoRole: role });
    if (!res.ok) return setError(res.error ?? t.common.errorBody);
    toast(t.auth.registered);
    router.push(safeNext(sp.get("next"), lang));
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5">
      <header>
        <h1 className="font-heading text-3xl font-bold">{t.auth.registerTitle}</h1>
        <p className="mt-2 text-sm text-muted">
          {t.auth.haveAccount}{" "}
          <Link href={href("/login")} className="font-medium text-accent hover:underline">
            {t.nav.login}
          </Link>
        </p>
      </header>
      {demo && (
        <Notice tone="warning" icon={<FlaskConical className="size-4 text-warning" aria-hidden />}>
          {t.auth.demoNote}
        </Notice>
      )}
      {error && (
        <Notice tone="danger" className="text-danger">
          {error}
        </Notice>
      )}
      <Field id="r-name" label={t.auth.name} required error={errors.name && t.auth.errors.name}>
        <Input id="r-name" autoComplete="name" invalid={!!errors.name} {...register("name")} />
      </Field>
      <Field id="r-email" label={t.auth.email} required error={errors.email && t.auth.errors.email}>
        <Input id="r-email" type="email" autoComplete="email" invalid={!!errors.email} {...register("email")} />
      </Field>
      <Field id="r-password" label={t.auth.password} required error={errors.password && t.auth.errors.password}>
        <PasswordInput id="r-password" autoComplete="new-password" invalid={!!errors.password} {...register("password")} />
        <StrengthMeter value={pw} />
      </Field>
      <Field id="r-birth" label={t.auth.birthYear} required hint={t.auth.ageNote} error={errors.birthYear && t.auth.errors.birthYear}>
        <Input id="r-birth" type="number" inputMode="numeric" min={1900} max={year} placeholder="2000" invalid={!!errors.birthYear} {...register("birthYear")} />
      </Field>
      <AnimatePresence initial={false}>
        {minor && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="grid gap-3 rounded-xl border border-accent/25 bg-accent/5 p-4">
              <p className="text-sm text-muted">{t.auth.minorNote}</p>
              <Checkbox id="r-guardian" label={t.auth.guardian} error={errors.guardian && t.auth.errors.guardian} {...register("guardian")} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <Checkbox
        id="r-terms"
        label={
          <>
            {t.auth.terms}{" "}
            <Link href={href("/legal/terms")} className="text-accent underline underline-offset-2">
              {t.nav.terms}
            </Link>{" "}
            ·{" "}
            <Link href={href("/legal/privacy")} className="text-accent underline underline-offset-2">
              {t.nav.privacy}
            </Link>
          </>
        }
        error={errors.terms && t.auth.errors.terms}
        {...register("terms")}
      />
      {demo && <DemoRolePicker value={role} onChange={setRole} />}
      <Button type="submit" size="lg" loading={isSubmitting} className="w-full">
        <UserPlus className="size-4" aria-hidden /> {t.auth.submitRegister}
      </Button>
    </form>
  );
}
