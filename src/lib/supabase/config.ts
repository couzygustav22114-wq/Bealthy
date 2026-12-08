/** True only when real Supabase credentials are provided via env. */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const integrations = {
  /** Supabase Auth + the contact/newsletter tables. */
  supabase: isSupabaseConfigured,
  /**
   * Per-user data (test results, mood, bookings, goals, community posts…) is still kept in the browser.
   * The tables and RLS exist (supabase/migrations), but the store functions in src/lib/store are not wired
   * to them yet. Flip to `isSupabaseConfigured` only after that work is done (docs/INTEGRATIONS.md).
   */
  userDataInDb: false,
  /**
   * AI assistant. On a server (Vercel) set ANTHROPIC_API_KEY. On a developer machine you can instead sign in
   * with `ant auth login` and set BEALTHY_AI=on; the SDK then uses that sign-in (docs/INTEGRATIONS.md).
   */
  ai: Boolean(process.env.ANTHROPIC_API_KEY) || process.env.BEALTHY_AI === "on",
  /** No email-sending code exists yet, so this stays false even if RESEND_API_KEY is set (docs/INTEGRATIONS.md). */
  email: false,
  payments: false,
  brainModel: Boolean(process.env.NEXT_PUBLIC_BRAIN_MODEL_URL),
};
