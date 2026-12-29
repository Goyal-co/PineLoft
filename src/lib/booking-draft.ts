// The booking a guest is currently filling in, so the floating WhatsApp button can include it.
export type BookingDraft = {
  villa: string;
  checkIn?: string;
  checkOut?: string;
  guests: number;
};

let draft: BookingDraft | null = null;
const listeners = new Set<() => void>();

export function setBookingDraft(next: BookingDraft | null) {
  draft = next;
  listeners.forEach((l) => l());
}

export function subscribeBookingDraft(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getBookingDraft() {
  return draft;
}

export function bookingWhatsappMessage(d: BookingDraft, intro = "Hello! I would like to book a stay at The Pine Loft.") {
  return [
    intro,
    "",
    `Villa: ${d.villa}`,
    `Check-in: ${d.checkIn || "Not selected yet"}`,
    `Check-out: ${d.checkOut || "Not selected yet"}`,
    `Guests: ${d.guests}`,
  ].join("\n");
}
