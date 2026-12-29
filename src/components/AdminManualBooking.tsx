"use client";

import { useState } from "react";
import { differenceInCalendarDays } from "date-fns";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { phoneDigits } from "@/lib/phone";

type Villa = { id: string; name: string };

const field =
  "w-full border border-neutral-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-neutral-900 bg-white";
const label = "block text-[10px] uppercase tracking-widest text-neutral-400 font-bold mb-1.5";

export default function AdminManualBooking({
  villas,
  initialVillaId,
  initialCheckIn,
  onClose,
  onCreated,
}: {
  villas: Villa[];
  initialVillaId?: string;
  initialCheckIn?: string;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [villaId, setVillaId] = useState(initialVillaId || villas[0]?.id || "");
  const [checkIn, setCheckIn] = useState(initialCheckIn || "");
  const [checkOut, setCheckOut] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [totalPrice, setTotalPrice] = useState("");
  const [sendEmail, setSendEmail] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const nights =
    checkIn && checkOut ? differenceInCalendarDays(new Date(checkOut), new Date(checkIn)) : 0;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          villa_id: villaId,
          check_in: checkIn,
          check_out: checkOut,
          guest_name: guestName,
          guest_phone: guestPhone,
          guest_email: guestEmail,
          total_price: totalPrice,
          send_email: sendEmail,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not create booking");
      toast.success("Booking confirmed, dates blocked");
      onCreated();
      onClose();
    } catch (err: any) {
      setError(err.message || "Could not create booking");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-6">
      <form
        onSubmit={submit}
        className="w-full max-w-lg max-h-[92vh] overflow-y-auto bg-white rounded-t-2xl sm:rounded-2xl p-6 sm:p-8 shadow-xl"
      >
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-xl font-serif">Add booking</h2>
            <p className="text-xs text-neutral-400 mt-1">
              Confirmed straight away and blocked on the website, Airbnb and MakeMyTrip.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="text-neutral-400 hover:text-neutral-900">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className={label}>Villa</label>
            <select className={field} value={villaId} onChange={(e) => setVillaId(e.target.value)} required>
              {villas.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={label}>Check-in</label>
              <input
                type="date"
                className={field}
                value={checkIn}
                onChange={(e) => {
                  setCheckIn(e.target.value);
                  if (checkOut && e.target.value >= checkOut) setCheckOut("");
                }}
                required
              />
            </div>
            <div>
              <label className={label}>Check-out</label>
              <input
                type="date"
                className={field}
                value={checkOut}
                min={checkIn || undefined}
                onChange={(e) => setCheckOut(e.target.value)}
                required
              />
            </div>
          </div>
          {nights > 0 && <p className="text-xs text-neutral-500 -mt-2">{nights} night{nights > 1 ? "s" : ""}</p>}

          <div>
            <label className={label}>Guest name</label>
            <input className={field} value={guestName} onChange={(e) => setGuestName(e.target.value)} required />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={label}>Phone</label>
              <input
                type="tel"
                inputMode="numeric"
                className={field}
                value={guestPhone}
                onChange={(e) => setGuestPhone(phoneDigits(e.target.value))}
                required
              />
            </div>
            <div>
              <label className={label}>Email (optional)</label>
              <input
                type="email"
                className={field}
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className={label}>Total ₹ (blank = villa price from Settings)</label>
            <input
              type="number"
              min="0"
              className={field}
              value={totalPrice}
              onChange={(e) => setTotalPrice(e.target.value)}
            />
          </div>

          {guestEmail && (
            <label className="flex items-center gap-2 text-sm text-neutral-600">
              <input type="checkbox" checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} />
              Email the booking confirmation to the guest
            </label>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>

        <div className="flex gap-3 mt-8">
          <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" className="flex-1" disabled={saving}>
            {saving ? "Saving…" : "Confirm booking"}
          </Button>
        </div>
      </form>
    </div>
  );
}
