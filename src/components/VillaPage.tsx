"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  Bath, Bed, Bike, Car, ChevronLeft, ChevronRight, ExternalLink, Flame, Gamepad2, Mic, PawPrint,
  Puzzle, Trees, Tv, UserCheck, Utensils, Waves, Wifi, Wind,
} from "lucide-react";
import BookingForm from "@/components/BookingForm";
import { PropertyDetails, SubpageNav, VillaComparison } from "@/components/SiteSections";
import { useSiteSettings } from "@/lib/use-site-settings";
import { DEFAULT_PRICING, formatInr, lowestRate } from "@/lib/pricing-calc";
import { PRICING_NOTES, VILLAS } from "@/lib/site-content";

export default function VillaPage({ number }: { number: 1 | 2 }) {
  const villa = VILLAS[number];
  const other = VILLAS[number === 1 ? 2 : 1];
  const [selected, setSelected] = useState(0);
  const { pricing } = useSiteSettings();
  const fromRate = lowestRate(pricing[villa.id] ?? DEFAULT_PRICING[villa.id]);
  const photos = villa.photos;
  const photo = photos[selected];
  const step = (delta: number) => setSelected((i) => (i + delta + photos.length) % photos.length);

  const amenities = [
    { icon: Bed, label: "2 Bedrooms", desc: villa.sleeping.map((s) => s.beds).join(" and ") },
    { icon: Bath, label: "2 Bathrooms", desc: "One for each bedroom" },
    { icon: Waves, label: "Private Pool", desc: "For your group only" },
    { icon: Trees, label: "Garden", desc: number === 1 ? "Fenced garden with a hammock" : "Lawn and outdoor dining" },
    { icon: Utensils, label: "Full Kitchen", desc: "Cooking equipment and utensils" },
    { icon: Tv, label: "55-inch Smart TV", desc: "For movies and gaming" },
    { icon: Gamepad2, label: number === 1 ? "Xbox" : "PS5", desc: "Gaming console" },
    { icon: Wifi, label: "WiFi", desc: "Internet throughout the villa" },
    { icon: Wind, label: "Air Conditioning", desc: "Comfortable climate control" },
    { icon: Mic, label: "Karaoke", desc: "Wireless microphones and speaker" },
    { icon: Puzzle, label: "Board Games", desc: "A selection for the whole group" },
    { icon: Flame, label: "Barbeque Grill", desc: "Outdoor grilling" },
    { icon: Bike, label: "Cycles", desc: "Available for guests" },
    { icon: Car, label: "Parking", desc: "On-site parking" },
    { icon: UserCheck, label: "Caretaker", desc: "On hand to assist" },
    { icon: PawPrint, label: "Pet Friendly", desc: "Pets are welcome" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SubpageNav />

      <main className="mx-auto max-w-7xl px-4 pb-24 pt-8 sm:px-8 sm:pt-10">
        <header className="mb-6 sm:mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">{villa.brand}</p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl">{villa.name}</h1>
          <p className="mt-2 text-sm font-medium text-muted-foreground">{villa.concept}</p>
          <p className="mt-3 max-w-3xl leading-relaxed text-foreground/85 sm:text-lg">{villa.summary}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
            <p className="text-muted-foreground">
              From <span className="font-serif text-3xl text-accent">{formatInr(fromRate)}</span> / night
            </p>
            <a href="#booking" className="bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground lg:hidden">
              Check Availability
            </a>
            <a href={villa.airbnb} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium text-accent underline-offset-4 hover:underline">
              View on Airbnb <ExternalLink size={14} />
            </a>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:grid-rows-[auto_1fr]">
            <section aria-label={`${villa.name} photos`} className="min-w-0 lg:col-start-1 lg:row-start-1">
              <div className="relative aspect-[4/3] overflow-hidden bg-foreground/90 sm:aspect-[16/10]">
                {selected !== 0 && (
                  <Image src={photo.src} alt="" aria-hidden fill sizes="96px" className="scale-110 object-cover opacity-60 blur-xl" />
                )}
                <Image
                  key={photo.src}
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  priority={selected === 0}
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  className={selected === 0 ? "object-cover" : "object-contain"}
                />
                <div className="absolute right-3 top-3 border border-border bg-background/95 px-3 py-2 text-sm font-medium">
                  From {formatInr(fromRate)}<span className="ml-0.5 text-xs text-muted-foreground">/night</span>
                </div>
                <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 shadow hover:bg-background">
                  <ChevronLeft size={20} />
                </button>
                <button type="button" onClick={() => step(1)} aria-label="Next photo" className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 shadow hover:bg-background">
                  <ChevronRight size={20} />
                </button>
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/75 to-transparent px-4 pb-3 pt-10 text-sm text-white">
                  <span>{photo.alt}</span>
                  <span className="shrink-0 tabular-nums">{selected + 1} / {photos.length}</span>
                </div>
              </div>
              <div className="mt-2 grid grid-cols-5 gap-1.5 sm:grid-cols-10">
                {photos.map((p, i) => (
                  <button
                    key={p.src}
                    type="button"
                    onClick={() => setSelected(i)}
                    aria-label={`Show photo ${i + 1}: ${p.alt}`}
                    aria-current={selected === i}
                    className={`relative aspect-square overflow-hidden transition-opacity ${
                      selected === i ? "ring-2 ring-inset ring-accent" : "opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image src={p.src} alt="" fill sizes="96px" className="object-cover" />
                    {selected === i && <span className="absolute inset-0 border-2 border-accent" />}
                  </button>
                ))}
              </div>
            </section>

          <aside id="booking" className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
            <BookingForm villaId={villa.id} villaName={villa.name} />
          </aside>

          <div className="min-w-0 space-y-12 lg:col-start-1 lg:row-start-2">
            <section>
              <h2 className="mb-4 font-serif text-2xl sm:text-3xl">About This Villa</h2>
              <div className="space-y-4 leading-relaxed text-foreground/85">
                {villa.description.map((para) => <p key={para}>{para}</p>)}
              </div>
              <div className="mt-6">
                <PropertyDetails />
              </div>
            </section>

            <section className="grid gap-6 sm:grid-cols-2">
              <div className="border border-border bg-card p-5">
                <h2 className="mb-3 font-serif text-xl">Layout</h2>
                <dl className="space-y-3 text-sm leading-relaxed">
                  {villa.layout.map((l) => (
                    <div key={l.floor}>
                      <dt className="font-semibold">{l.floor}</dt>
                      <dd className="text-foreground/85">{l.text}</dd>
                    </div>
                  ))}
                  <div>
                    <dt className="font-semibold">Outdoor spaces</dt>
                    <dd className="text-foreground/85">{villa.outdoor}</dd>
                  </div>
                </dl>
              </div>
              <div className="border border-border bg-card p-5">
                <h2 className="mb-3 font-serif text-xl">Sleeping Arrangements</h2>
                <ul className="space-y-2 text-sm">
                  {villa.sleeping.map((s) => (
                    <li key={s.room} className="flex items-center gap-2">
                      <Bed size={16} className="text-accent" />
                      <span className="font-semibold">{s.room}:</span> {s.beds}
                    </li>
                  ))}
                  <li className="flex items-center gap-2">
                    <Bed size={16} className="text-accent" />
                    <span className="font-semibold">Guests 5 &amp; 6:</span> Extra floor mattresses
                  </li>
                </ul>
                <p className="mt-3 text-sm leading-relaxed text-foreground/85">{villa.extraGuests}</p>
              </div>
            </section>

            <section>
              <h2 className="mb-4 font-serif text-2xl sm:text-3xl">Amenities &amp; Features</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                {amenities.map((item) => (
                  <div key={item.label} className="min-w-0 border border-border bg-card p-4">
                    <item.icon size={20} className="mb-2 text-accent" />
                    <h3 className="text-sm font-semibold">{item.label}</h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="mb-4 font-serif text-2xl sm:text-3xl">Pricing &amp; Fees</h2>
              <div className="space-y-3 text-sm leading-relaxed text-foreground/85">
                <p><span className="font-semibold text-foreground">Peak-season &amp; premium pricing:</span> {PRICING_NOTES.peak}</p>
                <p><span className="font-semibold text-foreground">Your booking amount:</span> {PRICING_NOTES.total}</p>
                {PRICING_NOTES.fees.map((fee) => (
                  <p key={fee.label}><span className="font-semibold text-foreground">{fee.label}:</span> {fee.value}</p>
                ))}
              </div>
            </section>
          </div>
        </div>

        <section className="mt-14">
          <h2 className="mb-4 font-serif text-2xl sm:text-3xl">Compare the Villas</h2>
          <VillaComparison />
          <div className="mt-6 text-center">
            <Link
              href={`/villa/${other.number}`}
              className="inline-flex items-center gap-2 border border-accent px-6 py-3 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              Explore {other.name} <ChevronRight size={16} />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
