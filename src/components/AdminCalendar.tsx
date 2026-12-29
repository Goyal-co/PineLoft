"use client";

import { useMemo, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { ChevronLeft, ChevronRight, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import ExternalBookingDetails from "@/components/ExternalBookingDetails";

type Booking = {
  id: string;
  villa_id: string;
  check_in: string;
  check_out: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  payment_status: string;
  total_price: number | string;
  external_details?: string | null;
};

type Villa = { id: string; name: string };

const day = (value: string) => String(value).slice(0, 10);

const isConfirmed = (s: string) => s === "confirmed" || s === "paid";
const isPending = (s: string) => s === "pending" || s === "reserved";
const isExternal = (s: string) => s === "external";
const isActive = (s: string) => isConfirmed(s) || isPending(s) || isExternal(s);
const canCancel = (s: string) => isConfirmed(s) || isPending(s);

function cellClass(status?: string) {
  if (!status) return "bg-white text-neutral-700";
  if (isConfirmed(status)) return "bg-green-100 text-green-800";
  if (isPending(status)) return "bg-amber-100 text-amber-800";
  return "bg-blue-100 text-blue-800";
}

function statusLabel(status: string) {
  if (isConfirmed(status)) return "Confirmed";
  if (isPending(status)) return "Pending hold";
  if (isExternal(status)) return "Airbnb / MakeMyTrip";
  return status;
}

export default function AdminCalendar({
  bookings,
  villas,
  updatingId,
  onCancel,
  onAdd,
}: {
  bookings: Booking[];
  villas: Villa[];
  updatingId: string | null;
  onCancel: (booking: Booking) => void;
  onAdd: (villaId: string, checkIn: string) => void;
}) {
  const [villaId, setVillaId] = useState<string>(villas[0]?.id || "");
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState<string | null>(null);

  const activeVillaId = villaId || villas[0]?.id || "";
  const villaBookings = useMemo(
    () => bookings.filter((b) => b.villa_id === activeVillaId && isActive(b.payment_status)),
    [bookings, activeVillaId]
  );

  // A booking blocks nights from check_in up to (not including) check_out.
  const bookingOnDay = (key: string) =>
    villaBookings.find((b) => day(b.check_in) <= key && key < day(b.check_out));

  const days = eachDayOfInterval({
    start: startOfWeek(month, { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }),
  });

  const monthStart = format(month, "yyyy-MM-dd");
  const monthEnd = format(endOfMonth(month), "yyyy-MM-dd");
  const monthBookings = villaBookings
    .filter((b) => day(b.check_in) <= monthEnd && day(b.check_out) > monthStart)
    .sort((a, b) => day(a.check_in).localeCompare(day(b.check_in)));

  const selectedBooking = selected ? bookingOnDay(selected) : undefined;
  const listed = selectedBooking ? [selectedBooking] : monthBookings;

  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-4 sm:p-6 md:p-8 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex gap-2">
          {villas.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => {
                setVillaId(v.id);
                setSelected(null);
              }}
              className={`px-4 py-2 text-sm rounded-lg border transition-colors ${
                v.id === activeVillaId
                  ? "bg-neutral-900 text-white border-neutral-900"
                  : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
              }`}
            >
              {v.name}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => setMonth((m) => addMonths(m, -1))}
            className="p-2 rounded-lg border border-neutral-200 hover:bg-neutral-50"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="w-36 text-center font-serif text-lg">{format(month, "MMMM yyyy")}</span>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => setMonth((m) => addMonths(m, 1))}
            className="p-2 rounded-lg border border-neutral-200 hover:bg-neutral-50"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-px bg-neutral-200 border border-neutral-200 rounded-lg overflow-hidden">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <div key={d} className="bg-neutral-50 py-2 text-center text-[10px] uppercase tracking-widest text-neutral-400">
            {d}
          </div>
        ))}
        {days.map((d) => {
          const key = format(d, "yyyy-MM-dd");
          const booking = bookingOnDay(key);
          const inMonth = isSameMonth(d, month);
          const isSelected = selected === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                if (booking) setSelected(isSelected ? null : key);
                else onAdd(activeVillaId, key);
              }}
              title={booking ? undefined : "Add a booking starting this day"}
              className={`h-14 sm:h-20 p-1.5 text-left align-top transition-all cursor-pointer ${cellClass(booking?.payment_status)} ${
                inMonth ? "" : "opacity-40"
              } ${isSelected ? "ring-2 ring-inset ring-neutral-900" : ""} ${booking ? "" : "hover:bg-neutral-50"}`}
            >
              <span className="text-xs font-medium">{format(d, "d")}</span>
              {booking && (
                <span className="hidden sm:block mt-1 text-[10px] leading-tight truncate">
                  {isExternal(booking.payment_status) ? "Platform" : booking.guest_name}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-xs text-neutral-400">Click an empty day to add a booking starting that day.</p>

      <div className="flex flex-wrap gap-4 mt-4 text-xs text-neutral-500">
        <span className="flex items-center gap-2"><i className="w-3 h-3 rounded bg-green-100 border border-green-300" /> Confirmed</span>
        <span className="flex items-center gap-2"><i className="w-3 h-3 rounded bg-amber-100 border border-amber-300" /> Pending hold</span>
        <span className="flex items-center gap-2"><i className="w-3 h-3 rounded bg-blue-100 border border-blue-300" /> Airbnb / MakeMyTrip</span>
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between mb-3">
          <p className="text-[10px] uppercase tracking-widest text-neutral-400 font-bold">
            {selectedBooking ? `Booking on ${format(new Date(selected as string), "dd MMM yyyy")}` : `Bookings in ${format(month, "MMMM yyyy")}`}
          </p>
          {selectedBooking && (
            <button type="button" onClick={() => setSelected(null)} className="text-xs text-neutral-500 underline">
              Show whole month
            </button>
          )}
        </div>
        {listed.length === 0 ? (
          <p className="text-sm text-neutral-400">No bookings this month.</p>
        ) : (
          <div className="divide-y divide-neutral-100 border border-neutral-100 rounded-lg">
            {listed.map((b) => (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  {isExternal(b.payment_status) ? (
                    <ExternalBookingDetails guestName={b.guest_name} details={b.external_details} compact />
                  ) : (
                    <p className="text-sm font-medium">
                      {b.guest_name}
                      <span className="ml-2 text-[10px] uppercase tracking-widest text-neutral-400">
                        {statusLabel(b.payment_status)}
                      </span>
                    </p>
                  )}
                  <p className="text-xs text-neutral-500 mt-1">
                    {format(new Date(day(b.check_in)), "dd MMM")} to {format(new Date(day(b.check_out)), "dd MMM yyyy")}
                    {!isExternal(b.payment_status) && ` · ${b.guest_phone} · ${b.guest_email}`}
                  </p>
                </div>
                {canCancel(b.payment_status) ? (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={updatingId === b.id}
                    onClick={() => onCancel(b)}
                    className="text-red-600 border-red-200 hover:bg-red-50"
                  >
                    <XCircle size={14} className="mr-2" />
                    Cancel booking
                  </Button>
                ) : (
                  <span className="text-xs text-neutral-400">Managed in Airbnb / MakeMyTrip</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
