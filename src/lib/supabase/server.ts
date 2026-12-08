import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "./config";

/** Server Supabase client bound to the request cookies, or null in demo mode. */
export async function getSupabaseServer() {
  if (!isSupabaseConfigured) return null;
  const store = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          /* called from a Server Component: cookies are read-only there */
        }
      },
    },
  });
}

/** Returns the signed-in user's role from user_profiles, or null. */
export async function getCurrentRole(): Promise<"user" | "specialist" | "admin" | null> {
  const sb = await getSupabaseServer();
  if (!sb) return null;
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) return null;
  const { data } = await sb.from("user_profiles").select("role").eq("id", auth.user.id).single();
  return (data?.role as "user" | "specialist" | "admin") ?? "user";
}
