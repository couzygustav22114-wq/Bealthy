"use client";
/**
 * Appointment repository (demo mode: localStorage).
 * Production: replace with Supabase calls. Double booking is then enforced by the
 * partial unique index `appointments_no_double_booking` (see supabase/migrations).
 */
import type { ConsultType, Specialist } from "@/content/specialists";
import { readKey, useLocal, writeKey } from "./local";
import { uid } from "@/lib/utils";

export type Booking = {
  id: string;
  specialistId: string;
  type: ConsultType;
  startsAt: string; // ISO
  minutes: number;
  name: string;
  email: string;
  phone: string;
  note?: string;
  status: "confirmed" | "cancelled";
  createdAt: string;
  userId?: string;
};

const KEY = "bookings";
export const BOOKING_WINDOW_DAYS = 60;

export function useBookings() {
  return useLocal<Booking[]>(KEY, []);
}

function sameSlot(a: Date, b: Date) {
  return Math.abs(a.getTime() - b.getTime()) < 60_000;
}

export function dayHasSchedule(s: Specialist, d: Date) {
  return (s.schedule[d.getDay()] ?? []).length > 0;
}

/** Available start times for a specialist on a given local date, excluding booked and past slots. */
export function availableSlots(s: Specialist, date: Date, bookings: Booking[], now = new Date()): Date[] {
  const hours = s.schedule[date.getDay()] ?? [];
  return hours
    .map((h) => new Date(date.getFullYear(), date.getMonth(), date.getDate(), h, 0, 0))
    .filter((slot) => slot.getTime() > now.getTime() + 60 * 60 * 1000) // at least 1h ahead
    .filter((slot) => !bookings.some((b) => b.specialistId === s.id && b.status === "confirmed" && sameSlot(new Date(b.startsAt), slot)));
}

export type BookResult = { ok: true; booking: Booking } | { ok: false; error: "taken" | "invalid" };

/** Re-validates against the latest stored bookings right before writing (prevents double booking). */
export function createBooking(s: Specialist, input: Omit<Booking, "id" | "status" | "createdAt" | "minutes" | "specialistId">): BookResult {
  const start = new Date(input.startsAt);
  if (!s.types.includes(input.type) || !(s.schedule[start.getDay()] ?? []).includes(start.getHours())) return { ok: false, error: "invalid" };
  const latest = readKey<Booking[]>(KEY, []);
  const free = availableSlots(s, start, latest).some((x) => sameSlot(x, start));
  if (!free) return { ok: false, error: "taken" };
  const booking: Booking = { ...input, id: uid(), specialistId: s.id, minutes: 50, status: "confirmed", createdAt: new Date().toISOString() };
  writeKey(KEY, [...latest, booking]);
  return { ok: true, booking };
}

export function cancelBooking(id: string) {
  const latest = readKey<Booking[]>(KEY, []);
  writeKey(
    KEY,
    latest.map((b) => (b.id === id ? { ...b, status: "cancelled" as const } : b)),
  );
}
