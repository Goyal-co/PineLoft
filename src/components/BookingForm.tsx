"use client";

import { useState, useEffect, useRef, useCallback, useMemo, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Calendar, Users, Loader2, CheckCircle2, ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { useSiteSettings } from "@/lib/use-site-settings";
import { computeStay, formatCompactInr, formatInr, lowestRate, nightlyRate, DEFAULT_PRICING, type StayQuote } from "@/lib/pricing-calc";
import { isValidPhone, phoneDigits, whatsappUrl } from "@/lib/phone";
import { PRICING_NOTES, VILLAS } from "@/lib/site-content";
import { bookingWhatsappMessage, setBookingDraft } from "@/lib/booking-draft";
import { format, eachDayOfInterval, parseISO, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, isSameMonth, isSameDay, isBefore, isAfter, addDays } from "date-fns";

interface BookingFormProps {
  villaId: string;
  villaName: string;
}

interface BookedRange {
  check_in: string;
  check_out: string;
}

function toNights(ranges: BookedRange[]): string[] {
  const nights: string[] = [];
  ranges.forEach((booking) => {
    const start = parseISO(booking.check_in);
    // check_out is exclusive for nights; last blocked night is day before checkout
    const end = addDays(parseISO(booking.check_out), -1);
    if (isBefore(end, start)) return;
    eachDayOfInterval({ start, end }).forEach((date) => nights.push(format(date, "yyyy-MM-dd")));
  });
  return nights;
}

function combineStays(parts: StayQuote[]): StayQuote {
  const rates = parts[0].rates.map((r, i) => ({
    date: r.date,
    price: parts.reduce((sum, p) => sum + (p.rates[i]?.price ?? 0), 0),
  }));
  const total = rates.reduce((sum, r) => sum + r.price, 0);
  return { nights: rates.length, total, average: rates.length ? Math.round(total / rates.length) : 0, rates };
}

function FieldLabel({ htmlFor, icon, children }: { htmlFor: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-foreground/80">
      {icon}
      <span>
        {children}
        <span className="ml-0.5 text-red-600" aria-hidden="true">*</span>
      </span>
    </label>
  );
}

const fieldClass =
  "w-full bg-background border border-border px-3 py-3 text-sm text-foreground placeholder:text-muted-foreground/80 focus:outline-none focus:ring-1 focus:ring-accent";

export default function BookingForm({ villaId, villaName }: BookingFormProps) {
  const { pricing, whatsapp } = useSiteSettings();
  const [both, setBoth] = useState(false);
  const pricings = useMemo(() => {
    const ids = both ? [VILLAS[1].id, VILLAS[2].id] : [villaId];
    return ids.map((id) => pricing[id] ?? DEFAULT_PRICING[id]);
  }, [both, villaId, pricing]);
  const selectedVilla = both ? "Villa No. 1 & Villa No. 2" : villaName;
  const maxGuests = both ? 12 : 6;
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(2);
  const [isChecking, setIsChecking] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [ownBooked, setOwnBooked] = useState<string[]>([]);
  const [otherBooked, setOtherBooked] = useState<string[]>([]);
  const bookedDates = useMemo(
    () => new Set(both ? [...ownBooked, ...otherBooked] : ownBooked),
    [both, ownBooked, otherBooked]
  );

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("book") === "both") {
      setBoth(true);
      setGuests(8);
    }
  }, []);
  const [guestInfo, setGuestInfo] = useState({
    name: "",
    email: "",
    phone: ""
  });

  // Calendar state
  const [showCheckInCalendar, setShowCheckInCalendar] = useState(false);
  const [showCheckOutCalendar, setShowCheckOutCalendar] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const calendarRef = useRef<HTMLDivElement>(null);

  const draft = useMemo(
    () => ({
      villa: selectedVilla,
      checkIn: checkIn ? format(parseISO(checkIn), "dd MMM yyyy") : undefined,
      checkOut: checkOut ? format(parseISO(checkOut), "dd MMM yyyy") : undefined,
      guests,
    }),
    [selectedVilla, checkIn, checkOut, guests]
  );
  useEffect(() => setBookingDraft(draft), [draft]);
  useEffect(() => () => setBookingDraft(null), []);

  // Close calendar when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (calendarRef.current && !calendarRef.current.contains(event.target as Node)) {
        setShowCheckInCalendar(false);
        setShowCheckOutCalendar(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch actively blocked dates (confirmed + non-expired holds + external)
  const loadingRef = useRef(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // fresh=true asks the server to re-sync Airbnb / MakeMyTrip first (it skips that if synced < 1 min ago).
  const fetchBookedDates = useCallback(async (fresh = false) => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    if (fresh) setIsRefreshing(true);
    {
      try {
        const res = await fetch(`/api/bookings/booked-dates?villa_id=${villaId}&with_other=1${fresh ? "&fresh=1" : ""}`, { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        setOwnBooked(toNights(json.ranges || []));
        setOtherBooked(toNights(json.otherRanges || []));
      } catch (error) {
        console.error('Failed to load booked dates', error);
      } finally {
        loadingRef.current = false;
        setIsRefreshing(false);
      }
    }
  }, [villaId]);

  useEffect(() => {
    // Show what we have straight away, then pull the latest from Airbnb / MakeMyTrip,
    // and keep refreshing every minute while the page stays open.
    fetchBookedDates(false).then(() => fetchBookedDates(true));
    const timer = setInterval(() => fetchBookedDates(true), 60 * 1000);
    return () => clearInterval(timer);
  }, [fetchBookedDates]);

  // Day-wise / weekday / seasonal prices set by the admin; the server re-checks the total.
  const nightRate = (day: string) => pricings.reduce((sum, p) => sum + nightlyRate(p, day), 0);
  const nightlyFrom = pricings.reduce((sum, p) => sum + lowestRate(p), 0);
  const stay = checkIn && checkOut ? combineStays(pricings.map((p) => computeStay(p, checkIn, checkOut))) : null;
  const totalPrice = stay?.total ?? 0;
  const ratesVary = !!stay && stay.rates.some((r) => r.price !== stay.rates[0].price);
  // After dates are picked, the large price follows the stay: one night shows that day's rate, longer stays show the average.
  const selectedNightRate = checkIn && !checkOut ? nightRate(checkIn) : null;
  const displayNightly =
    stay && stay.nights > 0 ? stay.average : selectedNightRate ?? nightlyFrom;
  const nightlyLabel =
    stay && stay.nights > 1
      ? "Avg / night"
      : stay && stay.nights === 1
        ? "This night"
        : selectedNightRate
          ? "This night"
          : "From / night";
  const nightlyHint =
    stay && stay.nights > 0
      ? ratesVary
        ? "Average of the selected dates"
        : `${stay.nights} night${stay.nights > 1 ? "s" : ""} at this rate`
      : selectedNightRate
        ? "Rate for the selected check-in date"
        : "Starting rate. Select dates to see your price.";

  const isDateBooked = (date: Date) => bookedDates.has(format(date, 'yyyy-MM-dd'));

  const chooseBoth = (next: boolean) => {
    if (next === both) return;
    setBoth(next);
    if (!next) {
      setGuests((g) => Math.min(g, 6));
      return;
    }
    // Drop a selection that the other villa can't take.
    const blocked = new Set([...ownBooked, ...otherBooked]);
    if (checkIn && blocked.has(checkIn)) {
      setCheckIn("");
      setCheckOut("");
      toast.info("Both villas aren't free on those dates. Please pick new dates.");
    } else if (checkIn && checkOut) {
      const nights = eachDayOfInterval({ start: parseISO(checkIn), end: addDays(parseISO(checkOut), -1) });
      if (nights.some((d) => blocked.has(format(d, "yyyy-MM-dd")))) {
        setCheckOut("");
        toast.info("Both villas aren't free for that whole stay. Please pick a new check-out date.");
      }
    }
  };

  // Nights run from check-in up to, but not including, check-out. A booked arrival day can still be a checkout day.
  const stayHasBookedNight = (start: Date, endExclusive: Date) => {
    if (!isBefore(start, endExclusive)) return true;
    return eachDayOfInterval({ start, end: addDays(endExclusive, -1) }).some((day) => isDateBooked(day));
  };

  const isDateDisabled = (date: Date, isCheckOut: boolean = false) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Past dates are disabled
    if (isBefore(date, today)) return true;

    // Checkout may land on the next guest's arrival day; only the nights before it must be free.
    if (isCheckOut && checkIn) {
      const checkInDate = parseISO(checkIn);
      if (!isAfter(date, checkInDate)) return true;
      return stayHasBookedNight(checkInDate, date);
    }
    
    // Check-in, and checkout before a check-in is chosen, cannot fall on a booked night
    if (isDateBooked(date)) return true;
    
    return false;
  };

  const handleDateSelect = (date: Date, isCheckOut: boolean = false) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    
    if (isCheckOut) {
      // Checkout day itself may be booked; the stay is blocked only if a night before checkout is booked
      if (checkIn && stayHasBookedNight(parseISO(checkIn), date)) {
        toast.error("Your selected range includes booked dates");
        return;
      }
      setCheckOut(dateStr);
      setShowCheckOutCalendar(false);
    } else {
      setCheckIn(dateStr);
      setShowCheckInCalendar(false);
      // Reset checkout if it's before new check-in
      if (checkOut && stayHasBookedNight(date, parseISO(checkOut))) {
        setCheckOut("");
      }
    }
  };

  const renderCalendar = (isCheckOut: boolean = false) => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const days = [];
    let day = startDate;

    while (day <= endDate) {
      days.push(day);
      day = addDays(day, 1);
    }

    const weeks = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return (
      <div
        ref={calendarRef}
        className="mt-3 w-full min-w-0 rounded-md border border-border bg-card p-3 shadow-lg"
      >
        <div className="mb-2 flex items-center justify-between">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setCurrentMonth(subMonths(currentMonth, 1));
            }}
            className="rounded-sm p-1.5 hover:bg-accent/10 transition-colors"
            aria-label="Previous month"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm font-medium tabular-nums">
            {format(currentMonth, "MMMM yyyy")}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setCurrentMonth(addMonths(currentMonth, 1));
            }}
            className="rounded-sm p-1.5 hover:bg-accent/10 transition-colors"
            aria-label="Next month"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="mb-1 grid grid-cols-7">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((dayName) => (
            <div
              key={dayName}
              className="py-1 text-center text-[10px] font-medium uppercase tracking-wide text-muted-foreground"
            >
              {dayName}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-px rounded-sm border border-border/70 bg-border/50">
          {weeks.map((week, weekIdx) =>
            week.map((dayDate, dayIdx) => {
              const disabled = isDateDisabled(dayDate, isCheckOut);
              const isBooked = isDateBooked(dayDate);
              // On the checkout calendar, a booked arrival day is selectable when the nights before it are free.
              const showBooked = isBooked && !(isCheckOut && !disabled);
              const isCurrentMonth = isSameMonth(dayDate, currentMonth);
              const isSelected =
                (checkIn && isSameDay(dayDate, parseISO(checkIn))) ||
                (checkOut && isSameDay(dayDate, parseISO(checkOut)));
              const isInRange =
                !!checkIn &&
                !!checkOut &&
                isAfter(dayDate, parseISO(checkIn)) &&
                isBefore(dayDate, parseISO(checkOut));
              const dayKey = format(dayDate, "yyyy-MM-dd");
              const dayPrice = nightRate(dayKey);
              const showPrice = isCurrentMonth && !showBooked && !isBefore(dayDate, today);

              return (
                <button
                  key={`${weekIdx}-${dayIdx}`}
                  type="button"
                  disabled={disabled}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (!disabled) handleDateSelect(dayDate, isCheckOut);
                  }}
                  className={[
                    "box-border flex h-12 w-full min-w-0 flex-col items-center justify-center gap-0.5 bg-card px-0.5 text-center transition-colors",
                    !isCurrentMonth ? "text-muted-foreground/35" : "",
                    disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer hover:bg-accent/10",
                    showBooked ? "bg-red-500/15 text-red-500 line-through" : "",
                    isSelected ? "bg-accent text-accent-foreground hover:bg-accent" : "",
                    isInRange && !isSelected ? "bg-accent/15" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <span className="text-[11px] leading-none sm:text-xs">{format(dayDate, "d")}</span>
                  <span
                    className={[
                      "h-2.5 max-w-full truncate text-[8px] leading-none tabular-nums",
                      showPrice ? "" : "invisible",
                      isSelected ? "text-accent-foreground/90" : "text-accent",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    {showPrice ? formatCompactInr(dayPrice) : ""}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border pt-2 text-[10px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-red-500/25" />
            Booked
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-accent" />
            Selected
          </span>
          <span>₹ prices / night</span>
        </div>
      </div>
    );
  };

  const handleBooking = async () => {
    const name = guestInfo.name.trim();
    const email = guestInfo.email.trim();
    if (!checkIn || !checkOut || !name || !email || !guestInfo.phone) {
      toast.error("Please fill in all required fields marked *");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }
    if (!isValidPhone(guestInfo.phone)) {
      toast.error("Please enter a valid phone number (10 to 15 digits)");
      return;
    }

    setIsChecking(true);
    try {
      const availRes = await fetch(
        `/api/bookings/check-availability?villa_id=${villaId}&check_in=${checkIn}&check_out=${checkOut}${both ? "&both=1" : ""}`
      );
      const { available, error } = await availRes.json();

      if (!available) {
        toast.error(error ? "Could not check availability. Please try again." : "Sorry, these dates are already booked.");
        if (!error) fetchBookedDates(false);
        return;
      }

      setIsProcessing(true);

      const confirmRes = await fetch("/api/bookings/confirm", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bookingData: {
            villa_id: villaId,
            both_villas: both,
            guests,
            check_in: checkIn,
            check_out: checkOut,
            guest_name: name,
            guest_email: email,
            guest_phone: guestInfo.phone,
            total_price: totalPrice,
          }
        }),
      });

      const result = await confirmRes.json();
      if (result.success) {
        setIsSuccess(true);
        toast.success(result.message || "Request received, dates held for 2 hours");
      } else {
        toast.error(result.error || "Booking request failed");
      }
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "An error occurred");
    } finally {
      setIsChecking(false);
      setIsProcessing(false);
    }
  };

  if (isSuccess) {
    const successUrl = whatsappUrl(
      whatsapp,
      bookingWhatsappMessage(draft, "Hello! I've just requested a booking at The Pine Loft. Looking forward to your confirmation!")
    );
    return (
      <div className="bg-card p-6 sm:p-8 border border-accent/20 flex flex-col items-center text-center space-y-6">
        <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center">
          <CheckCircle2 size={32} className="text-accent" />
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-serif">Booking Request Submitted!</h3>
          <p className="text-sm text-foreground/75">
            Thank you for choosing The Pine Loft. We&apos;ve held these dates for 2 hours while our team contacts you to confirm payment.
          </p>
        </div>
        <dl className="w-full pt-5 border-t border-border space-y-2 text-sm text-left">
          {[
            ["Villa", draft.villa],
            ["Check-in", draft.checkIn],
            ["Check-out", draft.checkOut],
            ["Guests", String(draft.guests)],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium text-right">{value}</dd>
            </div>
          ))}
        </dl>
        <a
          href={successUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full bg-[#1f8f4e] hover:bg-[#1a7a42] text-white flex items-center justify-center gap-2 py-4 uppercase tracking-widest text-xs font-bold"
        >
          <MessageCircle size={16} /> Notify via WhatsApp
        </a>
        <Button
          variant="outline"
          className="w-full rounded-none"
          onClick={() => window.location.href = "/"}
        >
          Return Home
        </Button>
      </div>
    );
  }

  const enquiryUrl = whatsappUrl(whatsapp, bookingWhatsappMessage(draft));

  return (
    <div className="bg-card p-4 sm:p-6 space-y-5 border border-border w-full min-w-0 max-w-full">
      <div role="radiogroup" aria-label="Villa selection" className="grid grid-cols-2 border border-border">
        {[
          { value: false, title: villaName, sub: "Up to 6 guests" },
          { value: true, title: "Both villas", sub: "Up to 12 guests" },
        ].map((opt) => (
          <button
            key={opt.title}
            type="button"
            role="radio"
            aria-checked={both === opt.value}
            onClick={() => chooseBoth(opt.value)}
            className={`px-2 py-2.5 text-center transition-colors ${
              both === opt.value ? "bg-accent text-accent-foreground" : "bg-background text-foreground hover:bg-accent/10"
            }`}
          >
            <span className="block text-sm font-medium">{opt.title}</span>
            <span className={`block text-xs ${both === opt.value ? "text-accent-foreground/85" : "text-muted-foreground"}`}>{opt.sub}</span>
          </button>
        ))}
      </div>

      <div className="pb-4 border-b border-border">
        <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
          {nightlyLabel}{both ? " · both villas" : ""}
        </p>
        <p className="text-3xl lg:text-4xl font-serif tabular-nums">{formatInr(displayNightly)}<span className="text-base font-light text-foreground/70">/night</span></p>
        <p className="text-xs text-muted-foreground mt-1">{nightlyHint}</p>
      </div>

      <p className="text-xs text-muted-foreground">
        Fields marked <span className="text-red-600">*</span> are required.
      </p>

      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5 min-w-0">
            <FieldLabel htmlFor="booking-check-in" icon={<Calendar size={12} />}>Check-in</FieldLabel>
            <button
              id="booking-check-in"
              type="button"
              onClick={() => {
                setShowCheckInCalendar(!showCheckInCalendar);
                setShowCheckOutCalendar(false);
                fetchBookedDates(true); // clicking the calendar re-syncs Airbnb / MakeMyTrip
                setCurrentMonth(checkIn ? parseISO(checkIn) : new Date());
              }}
              className={`${fieldClass} cursor-pointer text-left`}
            >
              {checkIn ? format(parseISO(checkIn), "MMM dd, yyyy") : "Select date"}
            </button>
          </div>
          <div className="space-y-1.5 min-w-0">
            <FieldLabel htmlFor="booking-check-out" icon={<Calendar size={12} />}>Check-out</FieldLabel>
            <button
              id="booking-check-out"
              type="button"
              onClick={() => {
                setShowCheckOutCalendar(!showCheckOutCalendar);
                setShowCheckInCalendar(false);
                fetchBookedDates(true); // clicking the calendar re-syncs Airbnb / MakeMyTrip
                setCurrentMonth(checkOut ? parseISO(checkOut) : checkIn ? parseISO(checkIn) : new Date());
              }}
              className={`${fieldClass} cursor-pointer text-left`}
            >
              {checkOut ? format(parseISO(checkOut), "MMM dd, yyyy") : "Select date"}
            </button>
          </div>
        </div>

        {/* Full-width calendar under both date fields so prices don't break the 2-column layout */}
        {showCheckInCalendar && renderCalendar(false)}
        {showCheckOutCalendar && renderCalendar(true)}

        <p className="text-xs text-muted-foreground min-h-4">
          {isRefreshing && (showCheckInCalendar || showCheckOutCalendar)
            ? "Updating availability…"
            : both
              ? "Dates marked in red are unavailable in at least one villa"
              : "Dates marked in red are unavailable"}
        </p>

        <div className="space-y-1.5">
          <FieldLabel htmlFor="booking-guests" icon={<Users size={12} />}>Guests</FieldLabel>
          <select
            id="booking-guests"
            required
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className={`${fieldClass} cursor-pointer`}
          >
            {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n} Guest{n > 1 ? "s" : ""}
              </option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">
            {both
              ? "Up to 6 guests in each villa."
              : guests > 4
                ? "Extra floor mattresses are provided for the 5th and 6th guests."
                : "More than 6 guests? Choose Both villas above."}
          </p>
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t border-border">
        <div className="space-y-1.5">
          <FieldLabel htmlFor="booking-name">Full Name</FieldLabel>
          <input
            id="booking-name"
            required
            autoComplete="name"
            placeholder="Your full name"
            value={guestInfo.name}
            onChange={(e) => setGuestInfo({ ...guestInfo, name: e.target.value })}
            className={fieldClass}
          />
        </div>
        <div className="space-y-1.5">
          <FieldLabel htmlFor="booking-email">Email Address</FieldLabel>
          <input
            id="booking-email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={guestInfo.email}
            onChange={(e) => setGuestInfo({ ...guestInfo, email: e.target.value })}
            className={fieldClass}
          />
        </div>
        <div className="space-y-1.5">
          <FieldLabel htmlFor="booking-phone">Phone Number</FieldLabel>
          <input
            id="booking-phone"
            type="tel"
            inputMode="numeric"
            pattern="[0-9]{10,15}"
            required
            autoComplete="tel-national"
            placeholder="10-digit mobile number"
            value={guestInfo.phone}
            onChange={(e) => setGuestInfo({ ...guestInfo, phone: phoneDigits(e.target.value) })}
            className={fieldClass}
          />
        </div>
      </div>

      {totalPrice > 0 && stay && (
        <div className="py-3 border-t border-b border-border border-dashed space-y-1">
          <div className="flex justify-between items-center gap-3">
            <span className="text-sm font-medium">Stay Total</span>
            <span className="text-xl font-serif text-accent tabular-nums">{formatInr(totalPrice)}</span>
          </div>
          <p className="text-xs text-muted-foreground">
            {stay.nights} night{stay.nights > 1 ? "s" : ""}
            {ratesVary
              ? ` · average ${formatInr(stay.average)}/night (rates vary by date)`
              : ` × ${formatInr(stay.average)}`}
            {both ? " · both villas" : ""}
          </p>
        </div>
      )}

      <Button
        onClick={handleBooking}
        disabled={isChecking || isProcessing}
        className="w-full bg-accent hover:bg-accent/90 text-accent-foreground rounded-none py-6 uppercase tracking-[0.18em] text-xs font-bold"
      >
        {isChecking || isProcessing ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          "Request for Booking"
        )}
      </Button>

      <a
        href={enquiryUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex w-full items-center justify-center gap-2 border border-[#1f8f4e] py-3 text-sm font-medium text-[#176c3b] hover:bg-[#1f8f4e]/10 transition-colors"
      >
        <MessageCircle size={16} /> Book on WhatsApp
      </a>

      <p className="text-center text-xs text-muted-foreground">
        No payment required online
      </p>

      <details className="border-t border-border pt-4 text-sm">
        <summary className="cursor-pointer font-medium text-accent">Pricing, taxes &amp; fees</summary>
        <div className="mt-3 space-y-3 text-foreground/80 leading-relaxed">
          <p>{PRICING_NOTES.total}</p>
          <p>{PRICING_NOTES.peak}</p>
          {PRICING_NOTES.fees.map((fee) => (
            <p key={fee.label}><span className="font-medium text-foreground">{fee.label}:</span> {fee.value}</p>
          ))}
        </div>
      </details>
    </div>
  );
}

