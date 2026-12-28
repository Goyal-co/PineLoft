"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Calendar, Users, Loader2, CheckCircle2, ChevronLeft, ChevronRight, X } from "lucide-react";
import { toast } from "sonner";
import { useSiteSettings } from "@/lib/use-site-settings";
import { computeStay, formatCompactInr, formatInr, lowestRate, nightlyRate } from "@/lib/pricing-calc";
import { whatsappUrl } from "@/lib/phone";
import { format, differenceInDays, eachDayOfInterval, parseISO, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, isSameMonth, isSameDay, isBefore, isAfter, addDays } from "date-fns";

interface BookingFormProps {
  villaId: string;
  villaName: string;
  pricePerNight: number;
}

interface BookedRange {
  check_in: string;
  check_out: string;
}

export default function BookingForm({ villaId, villaName, pricePerNight }: BookingFormProps) {
  const { pricing, whatsapp } = useSiteSettings();
  const villaPricing = pricing[villaId];
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(2);
  const [isChecking, setIsChecking] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [bookedDates, setBookedDates] = useState<string[]>([]);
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

  const [totalPrice, setTotalPrice] = useState(0);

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
        const res = await fetch(`/api/bookings/booked-dates?villa_id=${villaId}${fresh ? "&fresh=1" : ""}`, { cache: "no-store" });
        const json = await res.json();
        const ranges: BookedRange[] = json.ranges || [];
        const allBookedDates: string[] = [];
        ranges.forEach((booking) => {
          const start = parseISO(booking.check_in);
          // check_out is exclusive for nights; last blocked night is day before checkout
          const endExclusive = parseISO(booking.check_out);
          const end = addDays(endExclusive, -1);
          if (isBefore(end, start)) return;
          eachDayOfInterval({ start, end }).forEach((date) => {
            allBookedDates.push(format(date, 'yyyy-MM-dd'));
          });
        });
        setBookedDates(allBookedDates);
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

  useEffect(() => {
    if (checkIn && checkOut) {
      const days = differenceInDays(new Date(checkOut), new Date(checkIn));
      if (days > 0) {
        // Day-wise / weekday / seasonal prices set by the admin; the server re-checks the total.
        setTotalPrice(villaPricing ? computeStay(villaPricing, checkIn, checkOut).total : days * pricePerNight);
      } else {
        setTotalPrice(0);
      }
    }
  }, [checkIn, checkOut, pricePerNight, villaPricing]);

  const nightlyFrom = villaPricing ? lowestRate(villaPricing) : pricePerNight;
  const stay = villaPricing && checkIn && checkOut ? computeStay(villaPricing, checkIn, checkOut) : null;
  const ratesVary = !!stay && stay.rates.some((r) => r.price !== stay.rates[0].price);
  // After dates are picked, the large price follows the stay: one night shows that day's rate, longer stays show the average.
  const selectedNightRate =
    checkIn && !checkOut
      ? (villaPricing ? nightlyRate(villaPricing, checkIn) : pricePerNight)
      : null;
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
        : "Live admin rates - may vary by date";

  const isDateBooked = (date: Date) => {
    return bookedDates.includes(format(date, 'yyyy-MM-dd'));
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
      if (checkOut && new Date(checkOut) <= date) {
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
              const dayPrice = villaPricing ? nightlyRate(villaPricing, dayKey) : pricePerNight;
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
                    {showPrice ? formatCompactInr(dayPrice) : "12.5k"}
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
    if (!checkIn || !checkOut || !guestInfo.name || !guestInfo.email || !guestInfo.phone) {
      toast.error("Please fill in all details");
      return;
    }

    setIsChecking(true);
    try {
      const availRes = await fetch(`/api/bookings/check-availability?villa_id=${villaId}&check_in=${checkIn}&check_out=${checkOut}`);
      const { available } = await availRes.json();

      if (!available) {
        toast.error("Sorry, these dates are already booked.");
        setIsChecking(false);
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
            check_in: checkIn,
            check_out: checkOut,
            guest_name: guestInfo.name,
            guest_email: guestInfo.email,
            guest_phone: guestInfo.phone,
            total_price: totalPrice,
          }
        }),
      });

      const result = await confirmRes.json();
      if (result.success) {
        setIsSuccess(true);
        toast.success(result.message || "Request received — dates held for 2 hours");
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
    return (
      <div className="bg-card p-8 border border-accent/20 flex flex-col items-center text-center space-y-6">
        <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center">
          <CheckCircle2 size={32} className="text-accent" />
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-serif">Booking Request Submitted!</h3>
          <p className="text-sm opacity-60">
            Thank you for choosing The Pine Loft. We&apos;ve held these dates for 2 hours while our team contacts you to confirm payment.
          </p>
        </div>
        <div className="w-full pt-6 border-t border-border space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-xs uppercase tracking-widest opacity-40">
              <span>Villa</span>
              <span>Dates</span>
            </div>
            <div className="flex justify-between text-sm font-medium">
              <span>{villaName}</span>
              <span>{checkIn} to {checkOut}</span>
            </div>
          </div>
          
          <Button 
            className="w-full bg-[#25D366] hover:bg-[#25D366]/90 text-white rounded-none flex items-center justify-center gap-2 py-6 uppercase tracking-widest text-[10px] font-bold"
            onClick={() => {
              const message = `Hello! I've just requested a booking for ${villaName} from ${checkIn} to ${checkOut}. Looking forward to your confirmation!`;
              window.open(whatsappUrl(whatsapp, message), '_blank');
            }}
          >
            Notify via WhatsApp
          </Button>
        </div>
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

  return (
      <div className="bg-card p-4 sm:p-6 lg:p-8 space-y-5 border border-border w-full min-w-0 max-w-full">
        <div className="pb-4 border-b border-border">
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">{nightlyLabel}</p>
          <p className="text-3xl lg:text-4xl font-serif">{formatInr(displayNightly)}<span className="text-base font-light opacity-60">/night</span></p>
          <p className="text-[10px] text-muted-foreground mt-1">{nightlyHint}</p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5 min-w-0">
              <label className="text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                <Calendar size={10} /> Check-in
              </label>
              <button
                type="button"
                onClick={() => {
                  setShowCheckInCalendar(!showCheckInCalendar);
                  setShowCheckOutCalendar(false);
                  fetchBookedDates(true); // clicking the calendar re-syncs Airbnb / MakeMyTrip
                  setCurrentMonth(checkIn ? parseISO(checkIn) : new Date());
                }}
                className="w-full bg-background border border-border px-3 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-accent cursor-pointer text-left"
              >
                {checkIn ? format(parseISO(checkIn), "MMM dd, yyyy") : "Select date"}
              </button>
            </div>
            <div className="space-y-1.5 min-w-0">
              <label className="text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                <Calendar size={10} /> Check-out
              </label>
              <button
                type="button"
                onClick={() => {
                  setShowCheckOutCalendar(!showCheckOutCalendar);
                  setShowCheckInCalendar(false);
                  fetchBookedDates(true); // clicking the calendar re-syncs Airbnb / MakeMyTrip
                  setCurrentMonth(checkOut ? parseISO(checkOut) : checkIn ? parseISO(checkIn) : new Date());
                }}
                className="w-full bg-background border border-border px-3 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-accent cursor-pointer text-left"
              >
                {checkOut ? format(parseISO(checkOut), "MMM dd, yyyy") : "Select date"}
              </button>
            </div>
          </div>

          {/* Full-width calendar under both date fields so prices don't break the 2-column layout */}
          {showCheckInCalendar && renderCalendar(false)}
          {showCheckOutCalendar && renderCalendar(true)}

          {(bookedDates.length > 0 || isRefreshing) && (
            <p className="text-[10px] text-muted-foreground italic">
              {isRefreshing ? "Updating availability…" : "Dates marked in red are unavailable"}
            </p>
          )}

          <div className="space-y-1.5">
            <label className="text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
              <Users size={10} /> Guests
            </label>
            <select
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="w-full bg-background border border-border px-3 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-accent cursor-pointer"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} Guest{n > 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

      <div className="space-y-3 pt-4 border-t border-border">
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Guest Details</p>
        <input
          placeholder="Full Name"
          value={guestInfo.name}
          onChange={(e) => setGuestInfo({ ...guestInfo, name: e.target.value })}
          className="w-full bg-background border border-border px-3 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-accent"
        />
        <input
          type="email"
          placeholder="Email Address"
          value={guestInfo.email}
          onChange={(e) => setGuestInfo({ ...guestInfo, email: e.target.value })}
          className="w-full bg-background border border-border px-3 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-accent"
        />
        <input
          type="tel"
          placeholder="Phone Number"
          value={guestInfo.phone}
          onChange={(e) => setGuestInfo({ ...guestInfo, phone: e.target.value })}
          className="w-full bg-background border border-border px-3 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-accent"
        />
      </div>

      {totalPrice > 0 && (
        <div className="flex justify-between items-center py-3 border-t border-b border-border border-dashed">
          <span className="text-sm font-medium">Total Price</span>
          <span className="text-xl font-serif text-accent">{formatInr(totalPrice)}</span>
        </div>
      )}
      {totalPrice > 0 && stay && (
        <p className="text-[10px] text-muted-foreground -mt-2">
          {stay.nights} night{stay.nights > 1 ? "s" : ""}
          {ratesVary
            ? ` · average ${formatInr(stay.average)}/night (rates vary by date)`
            : ` × ${formatInr(stay.average)}`}
        </p>
      )}

      <Button 
        onClick={handleBooking}
        disabled={isChecking || isProcessing}
        className="w-full bg-accent hover:bg-accent/90 text-accent-foreground rounded-none py-5 uppercase tracking-[0.2em] text-xs font-bold"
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

      <p className="text-center text-[10px] text-muted-foreground uppercase tracking-wider">
        No payment required online
      </p>
    </div>
  );
}
