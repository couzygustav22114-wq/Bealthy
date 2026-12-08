import { NextResponse } from "next/server";
import { z } from "zod";
import { contactSchema } from "@/lib/validation/schemas";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const bodySchema = contactSchema.extend({
  lang: z.enum(["mn", "en"]).optional(),
  /** Honeypot: real people never see or fill this field. */
  website: z.string().max(0).optional(),
});

/**
 * Contact form.
 * - Supabase configured: the message is saved to `contact_messages` (RLS: visitors can insert, only admins can read)
 *   and the response says `delivered: true`. No email notification is sent yet (docs/INTEGRATIONS.md).
 * - Not configured: input is validated only, nothing is stored, and the response says `delivered: false`;
 *   the form tells the user so.
 * Message contents are never logged.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  if (!isSupabaseConfigured) return NextResponse.json({ ok: true, delivered: false });

  const { getSupabaseServer } = await import("@/lib/supabase/server");
  const sb = await getSupabaseServer();
  const { name, email, subject, message, lang } = parsed.data;
  const { error } = await sb!.from("contact_messages").insert({ name, email, subject, message, locale: lang ?? null });
  if (error) return NextResponse.json({ ok: false, error: "unavailable" }, { status: 503 });
  return NextResponse.json({ ok: true, delivered: true });
}
