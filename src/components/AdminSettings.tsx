"use client";

import { useEffect, useMemo, useState } from "react";
import { addDays, endOfMonth, format, parseISO } from "date-fns";
import { MessageCircle, Trash2, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { computeStay, WEEKDAY_NAMES, type VillaPricing } from "@/lib/pricing-calc";
import { formatWhatsapp } from "@/lib/phone";

type Villa = { id: string; name: string };
type Settings = { whatsapp: string; whatsappMessage: string; pricing: Record<string, VillaPricing> };

const input = "w-full border border-neutral-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-neutral-900 bg-white";
const label = "block text-[10px] uppercase tracking-widest text-neutral-400 font-bold mb-1.5";
// Show the week starting Monday; the data array is indexed by JS weekday (0 = Sunday).
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

async function save(body: Record<string, unknown>): Promise<Settings> {
  const res = await fetch("/api/admin/settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Could not save");
  return {
    whatsapp: json.whatsapp,
    whatsappMessage: json.whatsappMessage || "",
    pricing: json.pricing,
  };
}

function VillaPricingCard({
  villa,
  pricing,
  onChange,
}: {
  villa: Villa;
  pricing: VillaPricing;
  onChange: (next: Settings) => void;
}) {
  const [base, setBase] = useState(String(pricing.base_price));
  const [weekdays, setWeekdays] = useState<string[]>(pricing.weekday_prices.map((p) => (p ? String(p) : "")));
  const [busy, setBusy] = useState(false);

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [price, setPrice] = useState("");
  const [note, setNote] = useState("");

  const [previewIn, setPreviewIn] = useState("");
  const [previewOut, setPreviewOut] = useState("");
  const quote = previewIn && previewOut ? computeStay(pricing, previewIn, previewOut) : null;

  // Keep the inputs in step after a save.
  useEffect(() => {
    setBase(String(pricing.base_price));
    setWeekdays(pricing.weekday_prices.map((p) => (p ? String(p) : "")));
  }, [pricing]);

  const run = async (body: Record<string, unknown>, done: string) => {
    setBusy(true);
    try {
      onChange(await save({ ...body, villa_id: villa.id }));
      toast.success(done);
      return true;
    } catch (error: any) {
      toast.error(error.message || "Could not save");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const sortedOverrides = useMemo(
    () => [...pricing.overrides].sort((a, b) => a.start_date.localeCompare(b.start_date)),
    [pricing.overrides]
  );

  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-4 sm:p-6 md:p-8 shadow-sm space-y-8">
      <div className="flex items-center gap-3">
        <IndianRupee size={22} className="text-accent" />
        <div>
          <h3 className="text-xl font-serif">{villa.name} pricing</h3>
          <p className="text-sm text-neutral-400">
            Priority for each night: special date range → weekday price → default price.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-accent/20 bg-accent/5 p-4 sm:p-5 space-y-3">
        <div>
          <label className={label}>Default price per night (₹) — required</label>
          <input
            type="number"
            min="1"
            className={input}
            value={base}
            onChange={(e) => setBase(e.target.value)}
            placeholder="e.g. 12500"
          />
          <p className="text-[11px] text-neutral-500 mt-2 leading-relaxed">
            Used on the website and in the calendar for any date that does not have a weekday price or a special date-range price.
            Guests always see a rate for every available night.
          </p>
        </div>
        {Number(base) > 0 ? (
          <p className="text-sm text-neutral-600">
            Fallback tonight: <span className="font-serif text-accent text-lg">₹{Number(base).toLocaleString("en-IN")}</span>
            <span className="text-neutral-400"> / night</span>
          </p>
        ) : null}
      </div>

      <div>
        <p className={label}>Weekday prices (optional)</p>
        <p className="text-[11px] text-neutral-400 mb-3">
          Leave a day blank to use the default price above. Example: set Fri/Sat higher for weekends only.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {WEEK_ORDER.map((d) => (
            <div key={d}>
              <label className="block text-[11px] text-neutral-500 mb-1">{WEEKDAY_NAMES[d].slice(0, 3)} night</label>
              <input
                type="number"
                min="0"
                placeholder={base ? `Default ${base}` : "Default"}
                className={input}
                value={weekdays[d]}
                onChange={(e) => setWeekdays((prev) => prev.map((v, i) => (i === d ? e.target.value : v)))}
              />
            </div>
          ))}
        </div>
        <p className="text-[11px] text-neutral-400 mt-2">A &ldquo;Fri night&rdquo; is the night starting Friday (check-in Friday, check-out Saturday).</p>
      </div>

      <Button
        disabled={busy || !(Number(base) > 0)}
        onClick={() =>
          run({ type: "pricing", base_price: Number(base), weekday_prices: weekdays.map((v) => (v === "" ? null : Number(v))) }, "Default & weekly prices saved")
        }
      >
        Save default &amp; weekly prices
      </Button>

      <div className="border-t border-neutral-100 pt-6 space-y-4">
        <div>
          <h4 className="font-serif text-lg">Special prices (day / week / month / range)</h4>
          <p className="text-sm text-neutral-400">
            Optional. Only for dates that should differ from the default or weekday price (festivals, peak season).
            Dates you leave out keep using the default price.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 items-end">
          <div>
            <label className={label}>From</label>
            <input type="date" className={input} value={from} onChange={(e) => { setFrom(e.target.value); if (to && e.target.value > to) setTo(""); }} />
          </div>
          <div>
            <label className={label}>To</label>
            <input type="date" className={input} value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
          </div>
          <div>
            <label className={label}>Price / night (₹)</label>
            <input type="number" min="1" className={input} value={price} onChange={(e) => setPrice(e.target.value)} />
          </div>
          <div>
            <label className={label}>Label (optional)</label>
            <input className={input} placeholder="e.g. Diwali" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <Button
            disabled={busy || !from || !to || !price}
            onClick={async () => {
              const ok = await run({ type: "add_override", start_date: from, end_date: to, price: Number(price), label: note }, "Price added");
              if (ok) {
                setFrom("");
                setTo("");
                setPrice("");
                setNote("");
              }
            }}
          >
            Add price
          </Button>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <span className="text-neutral-400 self-center">Quick fill from the start date:</span>
          <button type="button" disabled={!from} onClick={() => setTo(from)} className="px-3 py-1.5 rounded-full border border-neutral-200 hover:bg-neutral-50 disabled:opacity-40">
            Single day
          </button>
          <button type="button" disabled={!from} onClick={() => setTo(format(addDays(parseISO(from), 6), "yyyy-MM-dd"))} className="px-3 py-1.5 rounded-full border border-neutral-200 hover:bg-neutral-50 disabled:opacity-40">
            7 days (week)
          </button>
          <button type="button" disabled={!from} onClick={() => setTo(format(endOfMonth(parseISO(from)), "yyyy-MM-dd"))} className="px-3 py-1.5 rounded-full border border-neutral-200 hover:bg-neutral-50 disabled:opacity-40">
            Until end of month
          </button>
        </div>

        {sortedOverrides.length === 0 ? (
          <p className="text-sm text-neutral-400">No special prices yet.</p>
        ) : (
          <div className="divide-y divide-neutral-100 border border-neutral-100 rounded-lg">
            {sortedOverrides.map((o) => (
              <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
                <div className="text-sm">
                  <span className="font-medium">₹{o.price.toLocaleString("en-IN")}</span> / night
                  <span className="text-neutral-500">
                    {" "}· {o.start_date === o.end_date ? format(parseISO(o.start_date), "dd MMM yyyy") : `${format(parseISO(o.start_date), "dd MMM yyyy")} → ${format(parseISO(o.end_date), "dd MMM yyyy")}`}
                  </span>
                  {o.label ? <span className="ml-2 text-xs text-neutral-400">({o.label})</span> : null}
                </div>
                <button
                  type="button"
                  disabled={busy}
                  aria-label="Remove price"
                  onClick={() => run({ type: "delete_override", id: o.id }, "Price removed")}
                  className="text-neutral-400 hover:text-red-600"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-neutral-100 pt-6">
        <h4 className="font-serif text-lg mb-3">Check a price</h4>
        <div className="grid gap-3 sm:grid-cols-3 items-end">
          <div>
            <label className={label}>Check-in</label>
            <input type="date" className={input} value={previewIn} onChange={(e) => setPreviewIn(e.target.value)} />
          </div>
          <div>
            <label className={label}>Check-out</label>
            <input type="date" className={input} value={previewOut} min={previewIn || undefined} onChange={(e) => setPreviewOut(e.target.value)} />
          </div>
          <p className="text-sm pb-2.5">
            {quote && quote.nights > 0 ? (
              <>
                <strong>₹{quote.total.toLocaleString("en-IN")}</strong> for {quote.nights} night{quote.nights > 1 ? "s" : ""}{" "}
                <span className="text-neutral-400">(avg ₹{quote.average.toLocaleString("en-IN")})</span>
              </>
            ) : (
              <span className="text-neutral-400">Pick dates to see what a guest pays (uses saved prices).</span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AdminSettings({ villas }: { villas: Villa[] }) {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [whatsapp, setWhatsapp] = useState("");
  const [whatsappMessage, setWhatsappMessage] = useState("");
  const [savingWa, setSavingWa] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((json) => {
        if (json.error) throw new Error(json.error);
        setSettings({
          whatsapp: json.whatsapp,
          whatsappMessage: json.whatsappMessage || "",
          pricing: json.pricing,
        });
        setWhatsapp(formatWhatsapp(json.whatsapp));
        setWhatsappMessage(json.whatsappMessage || "");
      })
      .catch((error) => toast.error(error.message || "Could not load settings"));
  }, []);

  if (!settings) return <p className="text-sm text-neutral-400">Loading settings…</p>;

  return (
    <div className="space-y-6 md:space-y-8">
      <div className="bg-white border border-neutral-200 rounded-xl p-4 sm:p-6 md:p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <MessageCircle size={22} className="text-accent" />
          <div>
            <h3 className="text-xl font-serif">WhatsApp</h3>
            <p className="text-sm text-neutral-400">
              Number for the floating button, booking confirmation, and emails. The initial message is auto-filled when a guest opens the chat.
            </p>
          </div>
        </div>
        <div className="space-y-4 max-w-xl">
          <div>
            <label className={label}>WhatsApp number</label>
            <input
              className={input}
              value={whatsapp}
              placeholder="+91 96866 02879"
              onChange={(e) => setWhatsapp(e.target.value)}
            />
            <p className="text-[11px] text-neutral-400 mt-2">Include the country code (a plain 10-digit number is treated as +91).</p>
          </div>
          <div>
            <label className={label}>Initial message</label>
            <textarea
              className={`${input} min-h-[96px] resize-y`}
              value={whatsappMessage}
              maxLength={500}
              placeholder="Hi! I'm interested in staying at The Pine Loft..."
              onChange={(e) => setWhatsappMessage(e.target.value)}
            />
            <p className="text-[11px] text-neutral-400 mt-2">
              Prefills the guest&apos;s WhatsApp chat when they tap the floating button. {whatsappMessage.length}/500
            </p>
          </div>
          <Button
            disabled={savingWa}
            onClick={async () => {
              setSavingWa(true);
              try {
                const next = await save({
                  type: "whatsapp",
                  number: whatsapp,
                  message: whatsappMessage,
                });
                setSettings(next);
                setWhatsapp(formatWhatsapp(next.whatsapp));
                setWhatsappMessage(next.whatsappMessage || "");
                toast.success("WhatsApp settings saved");
              } catch (error: any) {
                toast.error(error.message || "Could not save");
              } finally {
                setSavingWa(false);
              }
            }}
          >
            Save WhatsApp settings
          </Button>
        </div>
      </div>

      {villas.map((villa) =>
        settings.pricing[villa.id] ? (
          <VillaPricingCard key={villa.id} villa={villa} pricing={settings.pricing[villa.id]} onChange={setSettings} />
        ) : null
      )}
    </div>
  );
}
