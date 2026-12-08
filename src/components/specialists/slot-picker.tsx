"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Clock } from "lucide-react";
import { getSpecialist } from "@/content/specialists";
import { Calendar, fmtTime } from "@/components/booking/calendar";
import { availableSlots, dayHasSchedule, useBookings, BOOKING_WINDOW_DAYS } from "@/lib/store/bookings";
import { useI18n } from "@/components/providers/i18n";
import { todayKey } from "@/lib/utils";

/** Availability calendar on the profile page; picking a slot opens the booking wizard prefilled. */
export function SlotPicker({ specialistId }: { specialistId: string }) {
  const s = getSpecialist(specialistId)!;
  const { t, href } = useI18n();
  const router = useRouter();
  const [bookings, , hydrated] = useBookings();
  const [date, setDate] = useState<Date | null>(null);
  const slots = date && hydrated ? availableSlots(s, date, bookings) : [];
  return (
    <div className="grid gap-6 md:grid-cols-[minmax(17rem,20rem)_1fr]">
      <Calendar value={date} onChange={setDate} isEnabled={(d) => dayHasSchedule(s, d)} maxDays={BOOKING_WINDOW_DAYS} />
      <div>
        <p className="mb-3 text-sm font-medium">{t.booking.chooseTime}</p>
        {!date ? (
          <p className="text-sm text-muted">{t.booking.chooseDate}</p>
        ) : slots.length === 0 ? (
          <p className="text-sm text-muted">{t.booking.noSlots}</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {slots.map((sl) => (
              <button
                key={sl.toISOString()}
                onClick={() => router.push(`${href("/booking")}?specialist=${s.id}&date=${todayKey(sl)}&time=${sl.getHours()}`)}
                className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm font-medium hover:border-accent hover:text-accent"
              >
                <Clock className="size-3.5" aria-hidden /> {fmtTime(sl)}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
