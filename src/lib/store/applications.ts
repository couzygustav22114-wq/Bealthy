"use client";
/**
 * Specialist applications (demo mode: localStorage).
 * Production: insert into `specialist_applications` and upload documents to a private
 * Supabase Storage bucket; only admins can read them (see supabase/migrations).
 */
import { readKey, useLocal, writeKey } from "./local";
import { uid } from "@/lib/utils";
import type { SpecialtyKey } from "@/content/specialists";

export type ApplicationStatus = "pending" | "approved" | "rejected";
export type Application = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  profession: SpecialtyKey;
  license: string;
  years: number;
  organization?: string;
  languages: ("mn" | "en")[];
  bio?: string;
  /** Demo mode records only file names; nothing is uploaded. */
  documents: { kind: "license" | "diploma"; name: string; size: number }[];
  status: ApplicationStatus;
  reviewNote?: string;
  createdAt: string;
  reviewedAt?: string;
};

const KEY = "specialist-applications";

export function useApplications() {
  return useLocal<Application[]>(KEY, []);
}

export function submitApplication(input: Omit<Application, "id" | "status" | "createdAt">) {
  const app: Application = { ...input, id: uid(), status: "pending", createdAt: new Date().toISOString() };
  writeKey(KEY, [app, ...readKey<Application[]>(KEY, [])]);
  return app;
}

export function reviewApplication(id: string, status: Exclude<ApplicationStatus, "pending">, reviewNote?: string) {
  writeKey(
    KEY,
    readKey<Application[]>(KEY, []).map((a) => (a.id === id ? { ...a, status, reviewNote, reviewedAt: new Date().toISOString() } : a)),
  );
}
