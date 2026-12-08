"use client";
/**
 * Authentication abstraction.
 * - With NEXT_PUBLIC_SUPABASE_URL + ANON_KEY set: uses Supabase Auth (email/password),
 *   role is read from public.user_profiles (enforced server-side by RLS).
 * - Without them: DEMO MODE — a local, browser-only session. No password leaves the browser.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useLocal } from "@/lib/store/local";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { uid } from "@/lib/utils";

export type Role = "user" | "specialist" | "admin";
export type SessionUser = { id: string; name: string; email: string; role: Role; birthYear?: number; createdAt: string };

type AuthCtx = {
  user: SessionUser | null;
  ready: boolean;
  demo: boolean;
  login: (email: string, password: string, demoRole?: Role) => Promise<{ ok: boolean; error?: string }>;
  register: (data: { name: string; email: string; password: string; birthYear: number; guardianConsent?: boolean; demoRole?: Role }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (patch: Partial<Pick<SessionUser, "name" | "birthYear">>) => void;
};

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [demoUser, setDemoUser, hydrated] = useLocal<SessionUser | null>("session", null);
  const [sbUser, setSbUser] = useState<SessionUser | null>(null);
  const [sbReady, setSbReady] = useState(!isSupabaseConfigured);

  useEffect(() => {
    const sb = getSupabaseBrowser();
    if (!sb) return;
    const load = async () => {
      const { data } = await sb.auth.getUser();
      if (!data.user) {
        setSbUser(null);
      } else {
        const { data: p } = await sb.from("user_profiles").select("full_name, role, birth_year").eq("id", data.user.id).single();
        setSbUser({
          id: data.user.id,
          email: data.user.email ?? "",
          name: p?.full_name ?? data.user.email ?? "",
          role: (p?.role as Role) ?? "user",
          birthYear: p?.birth_year ?? undefined,
          createdAt: data.user.created_at,
        });
      }
      setSbReady(true);
    };
    load();
    const { data: sub } = sb.auth.onAuthStateChange(() => load());
    return () => sub.subscription.unsubscribe();
  }, []);

  const login = useCallback<AuthCtx["login"]>(
    async (email, password, demoRole = "user") => {
      const sb = getSupabaseBrowser();
      if (sb) {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        return error ? { ok: false, error: error.message } : { ok: true };
      }
      const name = email.split("@")[0];
      setDemoUser({ id: uid(), email, name, role: demoRole, createdAt: new Date().toISOString() });
      return { ok: true };
    },
    [setDemoUser],
  );

  const register = useCallback<AuthCtx["register"]>(
    async ({ name, email, password, birthYear, guardianConsent = false, demoRole = "user" }) => {
      const sb = getSupabaseBrowser();
      if (sb) {
        // Profile row is created by the on_auth_user_created trigger (see supabase/migrations).
        const { error } = await sb.auth.signUp({ email, password, options: { data: { full_name: name, birth_year: birthYear, guardian_consent: guardianConsent } } });
        return error ? { ok: false, error: error.message } : { ok: true };
      }
      setDemoUser({ id: uid(), email, name, role: demoRole, birthYear, createdAt: new Date().toISOString() });
      return { ok: true };
    },
    [setDemoUser],
  );

  const logout = useCallback(async () => {
    const sb = getSupabaseBrowser();
    if (sb) await sb.auth.signOut();
    setDemoUser(null);
  }, [setDemoUser]);

  const updateProfile = useCallback<AuthCtx["updateProfile"]>(
    (patch) => {
      if (isSupabaseConfigured) {
        const sb = getSupabaseBrowser();
        if (sb && sbUser) {
          sb.from("user_profiles").update({ full_name: patch.name, birth_year: patch.birthYear }).eq("id", sbUser.id);
          setSbUser({ ...sbUser, ...patch });
        }
        return;
      }
      setDemoUser((u) => (u ? { ...u, ...patch } : u));
    },
    [sbUser, setDemoUser],
  );

  const value = useMemo<AuthCtx>(
    () => ({
      user: isSupabaseConfigured ? sbUser : demoUser,
      ready: isSupabaseConfigured ? sbReady : hydrated,
      demo: !isSupabaseConfigured,
      login,
      register,
      logout,
      updateProfile,
    }),
    [sbUser, demoUser, sbReady, hydrated, login, register, logout, updateProfile],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth outside AuthProvider");
  return ctx;
}
