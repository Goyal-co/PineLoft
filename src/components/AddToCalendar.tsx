"use client";

import { useState } from "react";
import { Calendar, ChevronDown, Download } from "lucide-react";

interface AddToCalendarProps {
  villaNumber: 1 | 2;
}

export default function AddToCalendar({ villaNumber }: AddToCalendarProps) {
  const [open, setOpen] = useState(false);

  // Event details — starts today at 10:00 AM IST (UTC+5:30 = 04:30 UTC)
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  // Format for Google: YYYYMMDDTHHmmssZ
  const startGoogle = `${year}${month}${day}T043000Z`;
  const endGoogle   = `${year}${month}${day}T053000Z`;

  const title = encodeURIComponent(`Pine Loft Villa ${villaNumber} - Viewing / Booking Consultation`);
  const description = encodeURIComponent("Pine Loft villa viewing or booking consultation");
  const location = encodeURIComponent("Devanahalli, Bengaluru, Karnataka, India");

  const googleUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startGoogle}/${endGoogle}&details=${description}&location=${location}`;

  const outlookUrl = `https://outlook.live.com/calendar/0/deeplink/compose?subject=${title}&startdt=${year}-${month}-${day}T04:30:00Z&enddt=${year}-${month}-${day}T05:30:00Z&body=${description}&location=${location}`;

  const icsUrl = `/api/calendar/consult-villa-${villaNumber}.ics`;

  const options = [
    {
      label: "Google Calendar",
      icon: "🗓️",
      href: googleUrl,
      external: true,
    },
    {
      label: "Apple Calendar (.ics)",
      icon: "🍎",
      href: icsUrl,
      external: false,
    },
    {
      label: "Outlook Calendar",
      icon: "📅",
      href: outlookUrl,
      external: true,
    },
    {
      label: "Download .ics file",
      icon: null,
      href: icsUrl,
      external: false,
      download: true,
    },
  ];

  return (
    <div className="relative w-full sm:inline-block sm:w-auto">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full sm:w-auto items-center justify-center gap-2 px-5 py-3 bg-accent text-accent-foreground text-xs uppercase tracking-widest font-medium hover:bg-accent/90 transition-colors"
      >
        <Calendar size={14} />
        Add to Calendar
        <ChevronDown size={14} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <>
          {/* backdrop */}
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full mt-1 z-50 w-56 bg-card border border-border shadow-xl">
            {options.map((opt) => (
              <a
                key={opt.label}
                href={opt.href}
                target={opt.external ? "_blank" : undefined}
                rel={opt.external ? "noopener noreferrer" : undefined}
                download={opt.download ? `pine-loft-villa-${villaNumber}-consultation.ics` : undefined}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-background transition-colors border-b border-border/50 last:border-0"
              >
                {opt.icon ? (
                  <span className="text-base">{opt.icon}</span>
                ) : (
                  <Download size={14} className="text-accent" />
                )}
                <span>{opt.label}</span>
              </a>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
