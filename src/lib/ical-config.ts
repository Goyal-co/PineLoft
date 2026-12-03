// Airbnb iCal URLs for importing bookings
export const AIRBNB_ICAL_URLS = {
  villa1: "https://www.airbnb.co.in/calendar/ical/52341561.ics?t=3b118940eb634d14b83a15dfbce81ede",
  villa2: "https://www.airbnb.co.in/calendar/ical/1274308151080434318.ics?t=956d8b7e78cb4a579f359e744ff83ee5"
};

// Canonical villa UUIDs used in bookings / BookingForm
export const VILLA_IDS = {
  1: "a28724b5-42cd-437c-b3ef-92e63ef4b4ae",
  2: "2e959d55-8da9-46f1-8efa-e26d4a41b39f",
} as const;

/** Accepts "1"/"2", numeric ids, or a villa UUID and returns the UUID used in DB. */
export function resolveVillaId(villaId: string | number): string {
  const key = String(villaId);
  if (key === "1") return VILLA_IDS[1];
  if (key === "2") return VILLA_IDS[2];
  return key;
}

// Export URLs for external platforms to import from The Pine Loft
// These should be the full URL to your deployed site
export function getExportUrl(villaId: number, baseUrl: string): string {
  return `${baseUrl}/api/bookings/ical?villa_id=${villaId}`;
}
