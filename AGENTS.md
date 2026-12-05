## Project Summary
The Pine Loft is a premium vacation rental project featuring two luxury villas in Devanahalli, Bengaluru. The website provides high-end visual presentation, booking management, and contact inquiry handling.

## Tech Stack
- **Framework:** Next.js (App Router, Turbopack)
- **Styling:** Tailwind CSS, Framer Motion (animations)
- **Database:** Postgres via `pg` and `DATABASE_URL`. `docker compose up -d --build` runs Postgres and the production site on port 3000. Supabase is not used.
- **Admin login:** `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` are inserted into `admins` when that email is missing. Tables are created on first use if they do not exist.
- **Payments:** Removed (direct booking requests without payment); admin confirms after manual payment
- **Booking hold:** Requests are `pending` with a 2-hour `hold_expires_at`; admin Confirm → `confirmed` (permanent block), Cancel → `cancelled` (dates free); expired holds auto-cancel on next check
- **Email:** Brevo transactional API (`BREVO_API_KEY`, `EMAIL_FROM`, `ADMIN_EMAIL`) — skipped if the API key is unset. The sender address must be verified in Brevo (Gmail addresses are rejected; use `The Pine Loft <alert@thepineloft.com>`), and guest replies go to `ADMIN_EMAIL`. Emails and push alerts are sent after the response via `after()`. `vercel.json` pins functions to `bom1` (Mumbai) next to the RDS database. Hold, confirmation, and cancellation emails use the site theme, logo, and villa photo. Set `NEXT_PUBLIC_SITE_URL` to the public site so those images load in inboxes.
- **Admin PWA:** `/admin` is installable (manifest + service worker); enable Web Push with `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` for mobile booking alerts
- **Components:** Radix UI / shadcn/ui

## Architecture
- `src/app`: App Router with villa-specific pages and admin dashboard.
- `src/components`: Reusable UI components including BookingForm and ContactForm.
- `src/lib`: Postgres query helper (`db.ts`) and booking/iCal utilities.
- `public/images`: Villa photos served locally (no remote storage).
- `src/app/api`: Backend logic for bookings, contacts, and iCal sync.

## User Preferences
- **Contact:** WhatsApp notification for bookings to +91 96866 02879 (floating icon at bottom-right).
- **Tone:** Minimalist, luxury, serene aesthetic.
- **Admin:** Simplified management of bookings, inquiries, and calendar sync.
- **Booking:** "Request for Booking" flow (no online payment required).

## Project Guidelines
- Use relative URLs for client-side API calls.
- Maintain "Serenity Redefined" aesthetic across all UI elements.
- Phone number is mandatory in contact form.

## Common Patterns
- WhatsApp integration via floating icon for direct guest communication.
- Direct booking requests (no Razorpay payment required).
- Custom calendar picker with booked dates shown in red.
- iCal sync with Airbnb via /api/bookings/ical endpoint.
- Booked dates fetched from Postgres and blocked in calendar.

## Admin Settings (Prices & WhatsApp)
- Admin → Settings: WhatsApp number + initial chat message (floating button auto-fills the message; also used on booking success / emails) and per-villa pricing: **base price** (used for any date without a special rate), optional weekday prices (Mon–Sun), and date-range overrides (single day / week / month / any range; narrowest range wins). Confirmation emails include Add to Google Calendar + `.ics` download; public pages do not show Add to Calendar before confirmation.
- Stored in `site_settings`, `villa_pricing`, `price_overrides`. Public read: `/api/site-settings`. Logic in `src/lib/pricing-calc.ts` (shared); the server recomputes the booking total in `/api/bookings/confirm`. Homepage cards, villa image badges, booking form, and each calendar day show the live admin rate.
- Admin can also add a confirmed booking manually (Bookings/Calendar tab → Add booking) and cancel confirmed bookings from the Calendar tab.

## Calendar Sync (Airbnb/MakeMyTrip)
- **Export URLs to paste into the platforms (no query string, `.ics`):** `/calendar/mmt-villa-1.ics`, `/calendar/mmt-villa-2.ics`, `/calendar/airbnb-villa-1.ics`, `/calendar/airbnb-villa-2.ics`. Each leaves out that platform's own imported blocks so they never echo back; guest names are never published.
- Save 4 export links in Admin → Calendar Sync: Airbnb Villa 1/2 + MakeMyTrip Villa 1/2.
- **Auto-import:** `/api/bookings/auto-sync`. Opening the date picker calls `booked-dates?fresh=1`, which syncs all Airbnb and MakeMyTrip feeds first (skipped only if a sync finished under 5 seconds ago); the open booking page re-checks every minute. Booking requests and availability checks sync if the last sync is over 10 seconds old. The admin page syncs every 2 minutes. There is no cron job; syncing is driven by visitors.
- **Your export URLs** (paste into Airbnb/MMT Import Calendar): `/api/bookings/ical?villa_id=1` or `?villa_id=2`
- Feeds stored in `calendar_feeds` table; defaults seed Airbnb URLs from `src/lib/ical-config.ts`.
