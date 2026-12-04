"use client";

import { ExternalLink } from "lucide-react";

/** "Airbnb: Reserved" -> { platform: "Airbnb", summary: "Reserved" } */
export function parseExternalName(guestName: string) {
  const match = /^(Airbnb|MakeMyTrip):\s*(.*)$/.exec(guestName || "");
  return match
    ? { platform: match[1], summary: match[2] }
    : { platform: "Calendar import", summary: guestName || "" };
}

const URL_RE = /(https?:\/\/[^\s]+)/;

/**
 * Whatever the platform published about the guest: reservation link, phone digits, name...
 * Airbnb gives "Reservation URL" and the last 4 phone digits; MakeMyTrip text is shown as-is.
 */
export default function ExternalBookingDetails({
  guestName,
  details,
  compact = false,
}: {
  guestName: string;
  details?: string | null;
  compact?: boolean;
}) {
  const { platform, summary } = parseExternalName(guestName);
  const lines = (details || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const showSummary = summary && !/^(reserved|airbnb \(not available\)|not available)$/i.test(summary);

  return (
    <div className="space-y-1.5 text-sm">
      <p className="font-medium">
        {platform} booking
        {showSummary ? <span className="ml-2 font-normal text-neutral-500">{summary}</span> : null}
      </p>
      {lines.length === 0 ? (
        <p className="text-xs text-neutral-400">
          {platform} did not share guest details for this booking. Open it in the {platform} app to see them.
        </p>
      ) : (
        <ul className={compact ? "space-y-0.5" : "space-y-1"}>
          {lines.map((line, i) => {
            const split = /^([^:]{1,60}):\s*(.+)$/.exec(line);
            const label = split && !/^https?$/i.test(split[1]) ? split[1] : null;
            const value = split && label ? split[2] : line;
            const url = URL_RE.exec(value)?.[1];
            return (
              <li key={i} className="text-xs text-neutral-600 flex flex-wrap gap-x-2">
                {label ? <span className="text-neutral-400">{label}:</span> : null}
                {url ? (
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-accent underline underline-offset-2 break-all"
                  >
                    Open reservation <ExternalLink size={11} />
                  </a>
                ) : (
                  <span>{value}</span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
