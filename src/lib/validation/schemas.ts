import { z } from "zod";

/** Shared Zod schemas, used on both client (React Hook Form) and server (route handlers). */
export const newsletterSchema = z.object({
  email: z.email(),
  consent: z.literal(true),
  lang: z.enum(["mn", "en"]).optional(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email(),
  subject: z.string().min(1),
  message: z.string().trim().min(10).max(4000),
});

export const bookingContactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email(),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{6,20}$/),
  note: z.string().max(1000).optional(),
  ageConfirm: z.literal(true),
  consent: z.literal(true),
});

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

/** Evaluated when a form is validated (not at import), so the age check follows the calendar. */
const thisYear = () => new Date().getFullYear();

export const registerSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email: z.email(),
    password: z.string().min(8),
    birthYear: z.coerce.number().int().min(1900).refine((y) => y <= thisYear()),
    guardian: z.boolean().optional(),
    terms: z.literal(true),
  })
  .refine((d) => thisYear() - d.birthYear >= 16 || d.guardian === true, { path: ["guardian"] });

const MAX_FILE = 10 * 1024 * 1024;
const docFile = z
  .custom<FileList>((v) => typeof FileList !== "undefined" && v instanceof FileList && v.length === 1)
  .refine((f) => f[0].size <= MAX_FILE && /^(application\/pdf|image\/(jpeg|png|webp))$/.test(f[0].type));

export const specialistApplicationSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email(),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{6,20}$/).or(z.literal("")).optional(),
  profession: z.string().min(1),
  license: z.string().trim().min(3).max(40),
  years: z.coerce.number<string | number>().int().min(0).max(60),
  organization: z.string().trim().max(120).optional(),
  languages: z.array(z.enum(["mn", "en"])).min(1),
  bio: z.string().trim().max(600).optional(),
  licenseFile: docFile,
  diplomaFile: docFile,
  accuracy: z.literal(true),
});

export const chatSchema = z.object({
  lang: z.enum(["mn", "en"]),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) }))
    .min(1)
    .max(20),
});
