import { NextResponse } from "next/server";
import { newsletterSchema } from "@/lib/validation/schemas";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Newsletter subscription.
 * - Supabase configured: the address is saved to `newsletter_subscribers` with `confirmed_at = null`
 *   (RLS: visitors can insert, only admins can read). Double opt-in email is not implemented yet, so nobody
 *   is mailed until it is (docs/INTEGRATIONS.md).
 * - Not configured: input is validated only; nothing is stored and the response says `delivered: false`.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  if (!isSupabaseConfigured) return NextResponse.json({ ok: true, delivered: false });

  const { getSupabaseServer } = await import("@/lib/supabase/server");
  const sb = await getSupabaseServer();
  const { email, lang } = parsed.data;
  const { error } = await sb!.from("newsletter_subscribers").insert({ email: email.toLowerCase(), locale: lang ?? "mn" });
  // 23505 = already subscribed (unique email): treat as success without revealing anything else.
  if (error && error.code !== "23505") return NextResponse.json({ ok: false, error: "unavailable" }, { status: 503 });
  return NextResponse.json({ ok: true, delivered: true });
}
