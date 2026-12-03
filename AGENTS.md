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

## Calendar Sync (Airbnb/MakeMyTrip)
- Save 4 export links in Admin → Calendar Sync: Airbnb Villa 1/2 + MakeMyTrip Villa 1/2.
- **Auto-import:** `/api/bookings/auto-sync` (also runs ~every 10 minutes on availability/booked-dates + while admin is open).
- **Your export URLs** (paste into Airbnb/MMT Import Calendar): `/api/bookings/ical?villa_id=1` or `?villa_id=2`
- Feeds stored in `calendar_feeds` table; defaults seed Airbnb URLs from `src/lib/ical-config.ts`.
