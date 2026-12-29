"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import {
  Bike, ChevronDown, ChevronRight, Flame, Flower2, Gamepad2, Home as HomeIcon, Instagram, Mail, Mic, Phone,
  Puzzle, Sofa, Sun, Trophy, Users, Waves,
} from "lucide-react";
import ContactForm from "@/components/ContactForm";
import {
  FaqList, GoogleRatingBadge, GuestReviews, LocationDetails, PropertyDetails, SectionHeading, VillaComparison,
} from "@/components/SiteSections";
import { useSiteSettings } from "@/lib/use-site-settings";
import { DEFAULT_PRICING, formatInr, lowestRate } from "@/lib/pricing-calc";
import { ADDRESS, INSTAGRAM_URL, PRICING_NOTES, TAGLINE, VILLA_LIST } from "@/lib/site-content";

const experience = [
  {
    icon: Flower2,
    title: "Curated Garden Spaces",
    text: "Thoughtfully planted gardens and lawns surround each villa, bringing greenery to every window.",
    image: "/images/gallery/villa-1/dsc01420.jpg",
  },
  {
    icon: Sofa,
    title: "Warm & Intimate Interiors",
    text: "Natural wood, soft light and cosy living spaces made for unhurried time together.",
    image: "/images/gallery/villa-1/dsc01222.jpg",
  },
  {
    icon: Sun,
    title: "Private Outdoor Experiences",
    text: "Swim in your private pool, fire up the barbeque or unwind outdoors under the open sky.",
    image: "/images/gallery/villa-1/dsc01429.jpg",
  },
  {
    icon: HomeIcon,
    title: "A Sanctuary of Serenity",
    text: "A quiet, private retreat where you can slow down and leave the city behind.",
    image: "/images/gallery/villa-2/img_6241.jpg",
  },
];

const facilities = [
  { title: "Private Pool", desc: "Each villa has its own swimming pool.", img: "/images/gallery/villa-1/dsc01402.jpg", icon: Waves, pos: "center" },
  { title: "PS5 & Xbox Gaming", desc: "Xbox in Villa No. 1 and PS5 in Villa No. 2.", img: "/images/amenities/ps5.jpg", img2: "/images/amenities/xbox.jpg", icon: Gamepad2, pos: "center 75%" },
  { title: "Karaoke", desc: "Wireless microphones and a speaker for sing-alongs.", img: "/images/amenities/karaoke.jpg", icon: Mic, pos: "center" },
  { title: "Board Games", desc: "Monopoly, Sequence, Scotland Yard and more.", img: "/images/amenities/board-games.jpg", icon: Puzzle, pos: "center" },
  { title: "Barbeque", desc: "Grill outdoors in the garden.", img: "/images/amenities/barbeque.jpg", icon: Flame, pos: "center 40%" },
  { title: "Cycles", desc: "Ride around the neighbourhood.", img: "/images/amenities/cycles.jpg", icon: Bike, pos: "center 65%" },
  { title: "Cricket & Badminton", desc: "Equipment is provided on-site.", img: "/images/WhatsApp-Image-2026-02-14-at-8.37.28-PM-2-1771343372701.jpeg", icon: Trophy, pos: "center" },
  { title: "Outdoor Seating", desc: "Outdoor seating for relaxed evenings.", img: "/images/gallery/villa-2/dsc05883.jpg", icon: Sofa, pos: "center" },
];

const navLinks = [
  ["#villas", "Villas"],
  ["#experience", "Experience"],
  ["#testimonials", "Reviews"],
  ["#location", "Location"],
  ["#faq", "FAQ"],
];

export default function Home() {
  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [0, 700], [1, 0.3]);
  const textY = useTransform(scrollY, [0, 700], [0, -60]);
  const textOpacity = useTransform(scrollY, [0, 450], [1, 0]);
  const arrowOpacity = useTransform(scrollY, [0, 200], [1, 0]);
  const { pricing } = useSiteSettings();
  const priceOf = (id: string) => lowestRate(pricing[id] ?? DEFAULT_PRICING[id]);
  const bothPrice = VILLA_LIST.reduce((sum, v) => sum + priceOf(v.id), 0);

  return (
    <div className="relative overflow-x-hidden bg-background font-sans">
      <nav className="absolute top-0 z-50 flex w-full items-center justify-between px-4 py-4 text-white sm:px-8 sm:py-5">
        <Image
          src="/images/logo-transparent.png"
          alt="The Pine Loft"
          width={80}
          height={80}
          className="h-14 w-14 object-contain md:h-20 md:w-20"
          priority
        />
        <div className="hidden gap-4 text-xs font-medium uppercase tracking-widest md:flex lg:gap-8 lg:text-sm">
          {navLinks.map(([href, label]) => (
            <a key={href} href={href} className="text-white/90 transition-colors hover:text-white">{label}</a>
          ))}
        </div>
        <a href="#villas" className="border border-white/50 px-4 py-2 text-xs font-semibold uppercase tracking-widest md:hidden">
          Book
        </a>
      </nav>

      {/* Hero */}
      <section className="relative h-screen min-h-[480px] w-full overflow-hidden text-white supports-[height:100svh]:h-svh">
        <motion.div style={{ opacity: heroOpacity }} className="absolute inset-0 z-0">
          <motion.div
            initial={{ scale: 1, x: 0, y: 0 }}
            animate={{ scale: [1, 1.15, 1.1, 1.2, 1], x: [0, -20, 10, -10, 0], y: [0, -10, 5, -5, 0] }}
            transition={{ duration: 25, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
            className="absolute inset-0 h-full w-full"
          >
            <Image
              src="/images/hero-aerial.jpg"
              alt="Aerial view of The Pine Loft"
              fill
              priority
              sizes="100vw"
              className="object-cover object-center brightness-[0.4]"
            />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/90" />
        </motion.div>

        <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 pb-14 pt-20 text-center md:pt-24">
          <motion.div style={{ y: textY, opacity: textOpacity }} className="flex flex-col items-center">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
              <GoogleRatingBadge />
            </motion.div>
            <motion.h1
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              className="hero-title mt-4 max-w-full px-2 font-light tracking-tight sm:mt-5"
              aria-label={TAGLINE}
            >
              <span className="mb-[0.2em] block text-[0.47em] font-light leading-tight tracking-tight">The Pine Loft</span>
              <span className="block">Serenity</span> <span className="block font-serif italic text-accent">Redefined.</span>
            </motion.h1>
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1, delay: 0.3 }}
              className="mx-auto mt-[min(2rem,3.5vh)] max-w-xl px-2 text-base font-light tracking-wide text-white/80 sm:text-lg"
            >
              Two private 2 BHK villas with their own pools and gardens on IVC Road, Devanahalli, Bengaluru.
            </motion.p>
          </motion.div>
        </div>

        <motion.a
          href="#villas"
          aria-label="Scroll to villas"
          style={{ opacity: arrowOpacity }}
          className="absolute bottom-5 left-1/2 z-10 flex h-10 w-10 -translate-x-1/2 items-center justify-center"
        >
          <ChevronDown className="animate-bounce opacity-70" size={26} />
        </motion.a>
      </section>

      {/* Accommodations: the single section for each villa */}
      <section id="villas" className="bg-card py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <SectionHeading eyebrow="Our Accommodations" center>
            Private <span className="italic text-accent">Villas</span>
          </SectionHeading>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
            {VILLA_LIST.map((villa) => (
              <article key={villa.number} className="flex min-w-0 flex-col border border-border bg-background">
                <Link href={`/villa/${villa.number}`} className="group relative block aspect-[4/3] overflow-hidden">
                  <Image
                    src={villa.photos[0].src}
                    alt={villa.photos[0].alt}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute right-3 top-3 border border-border bg-background/95 px-3 py-2 text-sm font-medium sm:right-4 sm:top-4">
                    From {formatInr(priceOf(villa.id))}<span className="ml-0.5 text-xs text-muted-foreground">/night</span>
                  </div>
                </Link>
                <div className="flex flex-1 flex-col gap-4 p-5 sm:p-7">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">{villa.brand}</p>
                    <h3 className="mt-1 font-serif text-3xl">{villa.name}</h3>
                    <p className="mt-1 text-sm font-medium text-muted-foreground">{villa.concept}</p>
                  </div>
                  <p className="leading-relaxed text-foreground/85">{villa.cardText}</p>
                  <PropertyDetails compact />
                  <div className="mt-auto flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between md:flex-col md:items-stretch lg:flex-row lg:items-center">
                    <p className="whitespace-nowrap text-sm text-muted-foreground">
                      From <span className="font-serif text-2xl text-accent">{formatInr(priceOf(villa.id))}</span> / night
                    </p>
                    <Link
                      href={`/villa/${villa.number}`}
                      className="inline-flex items-center justify-center gap-2 whitespace-nowrap bg-accent px-5 py-3 text-sm font-semibold uppercase tracking-wider xl:px-6 text-accent-foreground transition-colors hover:bg-accent/90"
                    >
                      View &amp; Book <ChevronRight size={16} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-4 border border-accent/30 bg-background p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 lg:mt-8">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-accent/10">
                <Users size={20} className="text-accent" />
              </div>
              <div>
                <h3 className="font-serif text-xl">Book both villas together</h3>
                <p className="mt-1 text-sm text-foreground/80">
                  For groups of up to 12 guests. From {formatInr(bothPrice)} / night for both villas.
                </p>
              </div>
            </div>
            <Link
              href="/villa/1?book=both#booking"
              className="inline-flex shrink-0 items-center justify-center gap-2 border border-accent px-5 py-3 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              Book Both Villas <ChevronRight size={16} />
            </Link>
          </div>

          <div className="mt-12">
            <h3 className="mb-4 font-serif text-2xl">Villa No. 1 vs Villa No. 2</h3>
            <VillaComparison />
          </div>

          <div className="mt-12 border border-border bg-background p-5 sm:p-7">
            <h3 className="mb-4 font-serif text-2xl">Pricing &amp; Fees</h3>
            <div className="grid gap-5 text-sm leading-relaxed text-foreground/85 md:grid-cols-2">
              <div>
                <h4 className="mb-1 font-semibold text-foreground">Peak-season &amp; premium pricing</h4>
                <p>{PRICING_NOTES.peak}</p>
              </div>
              <div>
                <h4 className="mb-1 font-semibold text-foreground">Your booking amount</h4>
                <p>{PRICING_NOTES.total}</p>
              </div>
            </div>
            <dl className="mt-5 grid gap-5 border-t border-border pt-5 text-sm leading-relaxed md:grid-cols-3">
              {PRICING_NOTES.fees.map((fee) => (
                <div key={fee.label}>
                  <dt className="mb-1 font-semibold">{fee.label}</dt>
                  <dd className="text-foreground/85">{fee.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Experience */}
      <section id="experience" className="bg-background py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <SectionHeading eyebrow="The Experience" center>
            An escape into <span className="italic text-accent">Lush Greenery</span>
          </SectionHeading>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {experience.map((item) => (
              <article key={item.title} className="min-w-0">
                <div className="relative mb-4 aspect-[4/3] overflow-hidden">
                  <Image src={item.image} alt={item.title} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                </div>
                <h3 className="flex items-start gap-2 font-serif text-xl">
                  <item.icon size={18} className="mt-1 shrink-0 text-accent" />
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-foreground/80">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Facilities */}
      <section id="facilities" className="bg-card py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <SectionHeading eyebrow="Facilities">
            Beyond the <span className="italic text-accent">Living Space</span>
          </SectionHeading>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {facilities.map((item) => (
              <article key={item.title} className="min-w-0">
                <div className="relative mb-3 aspect-square overflow-hidden">
                  <div className={`absolute inset-x-0 top-0 ${item.img2 ? "h-1/2" : "h-full"}`}>
                    <Image
                      src={item.img}
                      alt={item.title}
                      fill
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      className="object-cover"
                      style={{ objectPosition: item.pos }}
                    />
                  </div>
                  {item.img2 && (
                    <div className="absolute inset-x-0 bottom-0 h-1/2 border-t-2 border-card">
                      <Image src={item.img2} alt="Xbox console" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" style={{ objectPosition: "center 45%" }} />
                    </div>
                  )}
                  <div className="absolute left-2 top-2 flex h-8 w-8 items-center justify-center bg-background/95 sm:left-3 sm:top-3 sm:h-10 sm:w-10">
                    <item.icon size={18} className="text-accent" />
                  </div>
                </div>
                <h3 className="font-serif text-lg sm:text-xl">{item.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-foreground/80">{item.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section id="testimonials" className="overflow-x-hidden bg-background py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <SectionHeading eyebrow="Guest Reviews" center>
            A Stay Worth <span className="italic text-accent">Coming Back To.</span>
          </SectionHeading>
          <GuestReviews />
        </div>
      </section>

      {/* Location */}
      <section id="location" className="bg-card py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <SectionHeading eyebrow="Our Location" center>
            IVC Road, Devanahalli, <span className="italic text-accent">Bengaluru</span>
          </SectionHeading>
          <LocationDetails />
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-background py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-8">
          <SectionHeading eyebrow="Guest Information" center>
            Frequently Asked <span className="italic text-accent">Questions</span>
          </SectionHeading>
          <FaqList />
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="border-t border-border bg-card pb-24 pt-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-[1fr_1.3fr_0.8fr]">
            <div className="min-w-0 space-y-5">
              <div>
                <p className="text-xl font-bold uppercase tracking-[0.18em]">The Pine Loft</p>
                <p className="mt-1 font-serif italic text-accent">Serenity Redefined.</p>
              </div>
              <address className="max-w-sm text-sm not-italic leading-relaxed text-foreground/80">{ADDRESS}</address>
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-widest text-accent">Contact Us</h3>
                <a href="tel:+919845326027" className="flex items-center gap-3 hover:text-accent">
                  <Phone size={16} className="shrink-0 text-accent" /> +91 98453 26027
                </a>
                <a href="mailto:thepineloftblr@gmail.com" className="flex min-w-0 items-center gap-3 hover:text-accent">
                  <Mail size={16} className="shrink-0 text-accent" />
                  <span className="break-all">thepineloftblr@gmail.com</span>
                </a>
              </div>
            </div>

            <div className="min-w-0">
              <h3 className="mb-5 text-xs font-semibold uppercase tracking-widest text-accent">Get in Touch</h3>
              <ContactForm />
            </div>

            <div className="min-w-0">
              <h3 className="mb-5 text-xs font-semibold uppercase tracking-widest text-accent">Social Media</h3>
              <ul className="space-y-3">
                <li>
                  <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 hover:text-accent">
                    <Instagram size={18} className="text-accent" /> Instagram
                  </a>
                </li>
                {VILLA_LIST.map((v) => (
                  <li key={v.number}>
                    <a href={v.airbnb} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 hover:text-accent">
                      <HomeIcon size={18} className="text-accent" /> Airbnb ({v.name})
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-12 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:justify-between">
            <span>© {new Date().getFullYear()} The Pine Loft. All rights reserved.</span>
            <span>{TAGLINE}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
