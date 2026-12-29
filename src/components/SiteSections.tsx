import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ChevronDown, Clock, ExternalLink, MapPin, Mountain, Plane, Star, Trophy, Trees } from "lucide-react";
import {
  ADDRESS,
  FAQS,
  GOOGLE_RATING,
  GUEST_STATS,
  MAP_EMBED_URL,
  MAP_LINK_URL,
  NEARBY_ATTRACTIONS,
  PROPERTY_DETAILS,
  VILLA_LIST,
} from "@/lib/site-content";

export function SectionHeading({ eyebrow, children, center = false }: { eyebrow: string; children: React.ReactNode; center?: boolean }) {
  return (
    <div className={`mb-8 sm:mb-10 ${center ? "text-center" : ""}`}>
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-accent">{eyebrow}</p>
      <h2 className="font-serif text-3xl leading-tight text-balance sm:text-4xl lg:text-5xl">{children}</h2>
    </div>
  );
}

export function SubpageNav() {
  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/95 px-4 py-3 backdrop-blur-md sm:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <Link href="/" className="flex shrink-0 items-center gap-2 text-foreground transition-colors hover:text-accent">
          <ArrowLeft size={18} />
          <span className="text-xs uppercase tracking-widest sm:text-sm">Home</span>
        </Link>
        <Link href="/" className="flex min-w-0 items-center gap-2">
          <Image src="/images/logo-transparent.png" alt="" width={36} height={36} className="h-9 w-9 object-contain" />
          <span className="truncate text-sm font-bold uppercase tracking-[0.15em] sm:text-base">The Pine Loft</span>
        </Link>
      </div>
    </nav>
  );
}

export function GoogleRatingBadge() {
  return (
    <a
      href="#testimonials"
      className="inline-flex items-center gap-2.5 border border-white/25 bg-black/35 px-4 py-2 text-sm text-white backdrop-blur-sm transition-colors hover:bg-black/50"
    >
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-sm font-bold text-[#4285F4]" aria-hidden="true">G</span>
      <span className="font-semibold">{GOOGLE_RATING}</span>
      <span className="flex" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => (
          <Star key={i} size={14} className="fill-amber-400 text-amber-400" />
        ))}
      </span>
      <span className="text-white/90">on Google</span>
    </a>
  );
}

export function PropertyDetails({ compact = false }: { compact?: boolean }) {
  return (
    <dl className={`grid gap-px border border-border bg-border ${compact ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-2 xl:grid-cols-3" : "grid-cols-2 sm:grid-cols-3 xl:grid-cols-5"}`}>
      {PROPERTY_DETAILS.map((d, i) => (
        <div
          key={d.label}
          className={`min-w-0 bg-background px-3 py-3 ${i === 4 ? (compact ? "col-span-2" : "col-span-2 xl:col-span-1") : ""}`}
        >
          <dt className="text-xs text-muted-foreground">{d.label}</dt>
          <dd className="mt-0.5 whitespace-nowrap font-medium text-foreground">{d.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function VillaComparison() {
  const rows = [
    { label: "Design", get: (v: (typeof VILLA_LIST)[number]) => v.concept },
    { label: "Layout", get: (v: (typeof VILLA_LIST)[number]) => v.layout.map((l) => `${l.floor}: ${l.text}`).join(". ") + "." },
    { label: "Outdoor spaces", get: (v: (typeof VILLA_LIST)[number]) => v.outdoor },
    { label: "Beds", get: (v: (typeof VILLA_LIST)[number]) => v.sleeping.map((s) => s.beds).join(" and ") },
    { label: "Gaming", get: (v: (typeof VILLA_LIST)[number]) => (v.number === 1 ? "Xbox" : "PS5") },
  ];
  return (
    <div className="border border-border bg-background">
      <div className="grid grid-cols-2 border-b border-border bg-card sm:grid-cols-[9rem_1fr_1fr]">
        <div className="hidden px-4 py-3 sm:block" />
        {VILLA_LIST.map((v) => (
          <div key={v.number} className="px-4 py-3 font-serif text-lg">{v.name}</div>
        ))}
      </div>
      {rows.map((row) => (
        <div key={row.label} className="grid grid-cols-2 border-b border-border last:border-b-0 sm:grid-cols-[9rem_1fr_1fr]">
          <div className="col-span-2 px-4 pt-3 text-xs font-semibold uppercase tracking-wider text-accent sm:col-span-1 sm:py-4">{row.label}</div>
          {VILLA_LIST.map((v) => (
            <div key={v.number} className="min-w-0 px-4 pb-3 pt-1 text-sm leading-relaxed text-foreground/85 sm:py-4">{row.get(v)}</div>
          ))}
        </div>
      ))}
    </div>
  );
}

const attractionIcons = { airport: Plane, hills: Mountain, riding: Trees, sports: Trophy };

export function LocationDetails() {
  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="flex min-w-0 flex-col justify-center gap-5 border border-border bg-background p-6 sm:p-8 lg:col-span-2">
          <div className="flex h-12 w-12 items-center justify-center bg-accent/10">
            <MapPin className="text-accent" size={22} />
          </div>
          <div>
            <h3 className="mb-2 font-serif text-2xl">Property Address</h3>
            <address className="not-italic leading-relaxed text-foreground/85">{ADDRESS}</address>
          </div>
          <a
            href={MAP_LINK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-2 bg-accent px-5 py-3 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent/90"
          >
            Open in Google Maps <ExternalLink size={14} />
          </a>
        </div>
        <div className="min-h-[320px] overflow-hidden border border-border bg-muted lg:col-span-3 lg:min-h-[400px]">
          <iframe
            title="Map showing The Pine Loft on IVC Road, Devanahalli"
            src={MAP_EMBED_URL}
            className="h-full min-h-[320px] w-full border-0 lg:min-h-[400px]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>

      <div>
        <h3 className="mb-5 font-serif text-2xl">Nearby Attractions</h3>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {NEARBY_ATTRACTIONS.map((a) => {
            const Icon = attractionIcons[a.kind];
            return (
              <article key={a.name} className="flex min-w-0 flex-col overflow-hidden border border-border bg-background">
                <div className="relative aspect-[16/10]">
                  <Image src={a.image} alt={a.name} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                  <div className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center bg-background/95">
                    <Icon size={16} className="text-accent" />
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h4 className="font-serif text-lg leading-snug lg:min-h-[3.1rem]">{a.name}</h4>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-foreground/75">{a.description}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-sm font-medium">
                    <span className="inline-flex items-center gap-1.5"><MapPin size={14} className="text-accent" />{a.distance}</span>
                    <span className="inline-flex items-center gap-1.5"><Clock size={14} className="text-accent" />{a.time}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">Distances and drive times are approximate and vary with traffic.</p>
      </div>
    </div>
  );
}

export function GuestReviews() {
  return (
    <>
      <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {GUEST_STATS.map((stat) => (
          <div key={stat.label} className="min-w-0 border border-border bg-card px-3 py-6 text-center">
            <p className="font-serif text-3xl text-accent sm:text-4xl">{stat.value}</p>
            <p className="mt-2 text-sm leading-snug text-foreground/80">{stat.label}</p>
          </div>
        ))}
      </div>
      <div className="reviews-widget max-w-full overflow-x-hidden">
        <div className="elfsight-app-e2948864-f14e-4004-9fb8-53d4cb707e41 max-w-full" data-elfsight-app-lazy></div>
      </div>
    </>
  );
}

export function FaqList() {
  return (
    <div className="divide-y divide-border border border-border bg-background">
      {FAQS.map((f) => (
        <details key={f.q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-medium [&::-webkit-details-marker]:hidden">
            {f.q}
            <ChevronDown size={18} className="shrink-0 text-accent transition-transform group-open:rotate-180" />
          </summary>
          <p className="px-5 pb-5 leading-relaxed text-foreground/80">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
