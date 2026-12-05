"use client";
// Pool image updated
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { 
  ChevronRight, Wifi, Tv, Utensils, Coffee, MapPin, Clock, Plane, Train, 
  Car, ShoppingBag, Trees, Building2, Landmark, Star, Quote, ChevronLeft,
  Gamepad2, Flame, Waves, Puzzle, Bike, Phone, Mail, CalendarPlus
} from "lucide-react";

import ContactForm from "@/components/ContactForm";
import { useSiteSettings } from "@/lib/use-site-settings";
import { formatInr, lowestRate } from "@/lib/pricing-calc";
import { VILLA_IDS } from "@/lib/ical-config";

const villa1Preview = {
  name: "Villa No. 1",
  subtitle: "The Sanctuary",
  desc: "Cedar-clad warmth meets lush garden views",
  image: "/images/DSC01435-1-resized-1766657865657.jpg",
  price: "₹12,500",
  link: "/villa/1"
};

const villa2Preview = {
  name: "Villa No. 2",
  subtitle: "Private Oasis",
  desc: "Contemporary design with sunset vistas",
  image: "/images/DSC05877-resized-1766657893555.jpg",
  price: "₹14,000",
  link: "/villa/2"
};

const nearbyAttractions = [
  {
    name: "Kempegowda International Airport",
    distance: "8 km",
    time: "15 min",
    icon: Plane,
    description: "Bengaluru's main international airport, offering connections worldwide",
    image: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=2074&auto=format&fit=crop"
  },
  {
    name: "Nandi Hills",
    distance: "35 km",
    time: "45 min",
    icon: Trees,
    description: "Ancient hilltop fortress famous for sunrise views and cycling",
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=2070&auto=format&fit=crop"
  },
  {
    name: "ISKCON Temple Bangalore",
    distance: "40 km",
    time: "55 min",
    icon: Landmark,
    description: "One of the largest ISKCON temples in the world",
    image: "/images/image-1770219043144.png"
  },
  {
    name: "Devanahalli Fort",
    distance: "3 km",
    time: "8 min",
    icon: Building2,
    description: "Historic birthplace of Tipu Sultan, dating back to 1501",
    image: "https://images.unsplash.com/photo-1599661046289-e31897846e41?q=80&w=2070&auto=format&fit=crop"
  },
  {
    name: "Elements Mall",
    distance: "12 km",
    time: "20 min",
    icon: ShoppingBag,
    description: "Premium shopping destination near the airport",
    image: "https://images.unsplash.com/photo-1519567241046-7f570eee3ce6?q=80&w=2070&auto=format&fit=crop"
  },
  {
    name: "Prestige Golfshire Club",
    distance: "10 km",
    time: "15 min",
    icon: Landmark,
    description: "Premier golf resort and clubhouse with world-class amenities",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2070&auto=format&fit=crop"
  },
  {
    name: "Bhoga Nandeeshwara Temple",
    distance: "25 km",
    time: "35 min",
    icon: Landmark,
    description: "9th-century Chola-era temple at the foothills of Nandi Hills",
    image: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?q=80&w=2070&auto=format&fit=crop"
  }
];

const diningOptions = [
  {
    name: "The Taj Gateway Hotel",
    cuisine: "Multi-cuisine",
    distance: "10 km",
    description: "Fine dining with international and Indian cuisines"
  },
  {
    name: "Rasta Cafe",
    cuisine: "Continental, Indian",
    distance: "28 km",
    description: "Iconic highway cafe popular among bikers and travelers"
  },
  {
    name: "Grasshopper",
    cuisine: "Farm-to-table",
    distance: "35 km",
    description: "Award-winning sustainable dining experience"
  }
];

const localHighlights = [
  {
    title: "Rich Heritage",
    description: "Devanahalli is the birthplace of Tipu Sultan, the legendary Tiger of Mysore. The 500-year-old fort still stands as a testament to the region's historical significance."
  },
  {
    title: "Aerospace Hub",
    description: "Home to the Aerospace SEZ and numerous aviation companies, Devanahalli is Karnataka's emerging technology and aerospace corridor."
  },
  {
    title: "Vineyard Country",
    description: "The Nandi Hills region hosts several vineyards including Grover Zampa, perfect for wine tasting tours and vineyard walks."
  },
  {
    title: "Cycling Paradise",
    description: "The scenic roads around Devanahalli and leading to Nandi Hills are popular among cycling enthusiasts, especially during early mornings."
  }
];

const guestStats = [
  { value: "4.9", label: "Average Rating" },
  { value: "200+", label: "Happy Guests" },
  { value: "98%", label: "Would Return" },
  { value: "150+", label: "5-Star Reviews" }
];

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const [activeVilla, setActiveVilla] = useState<1 | 2>(1);
  const currentVilla = activeVilla === 1 ? villa1Preview : villa2Preview;
  // Nightly prices are set by the admin; the static values are only the first-paint fallback.
  const { pricing } = useSiteSettings();
  const priceOf = (villa: 1 | 2, fallback: string) => {
    const p = pricing[VILLA_IDS[villa]];
    return p ? formatInr(lowestRate(p)) : fallback;
  };
  
  return (
    <div ref={containerRef} className="relative bg-background font-sans overflow-x-hidden">
        <nav className="absolute md:fixed top-0 z-50 flex w-full items-center justify-between px-4 sm:px-8 py-4 sm:py-6 text-white md:bg-gradient-to-b md:from-black/30 md:to-transparent">
            <div className="flex items-center gap-3">
              {/* Pine Loft Logo */}
              <Image 
                src="/images/image-1770218684062.png"
                alt="The Pine Loft"
                  width={80}
                  height={80}
                  className="rounded-full w-12 h-12 md:w-20 md:h-20"
                style={{ background: 'transparent' }}
              />
            </div>
        <div className="hidden md:flex gap-8 text-xs font-medium tracking-widest uppercase opacity-80">
            <a href="#villas" className="hover:opacity-100 transition-opacity">Villas</a>
            <a href="#experience" className="hover:opacity-100 transition-opacity">Experience</a>
            <a href="#location" className="hover:opacity-100 transition-opacity">Location</a>
            <a href="#testimonials" className="hover:opacity-100 transition-opacity">Guest Voices</a>
          </div>
      </nav>

        {/* Hero Section */}
        <section className="relative h-screen w-full overflow-hidden text-white">
          <motion.div 
            style={{ 
              opacity: useTransform(scrollYProgress, [0, 0.2], [1, 0.3])
            }}
            className="absolute inset-0 z-0"
          >
            {/* Ken Burns animated image with slow zoom and pan */}
            <motion.div
              initial={{ scale: 1, x: 0, y: 0 }}
              animate={{ 
                scale: [1, 1.15, 1.1, 1.2, 1],
                x: [0, -20, 10, -10, 0],
                y: [0, -10, 5, -5, 0]
              }}
              transition={{ 
                duration: 25,
                repeat: Infinity,
                repeatType: "reverse",
                ease: "easeInOut"
              }}
              className="absolute inset-0 w-full h-full"
            >
              <Image
                src="https://images.unsplash.com/photo-1448375240586-882707db888b?q=80&w=2070&auto=format&fit=crop"
                alt="Forest Mountain Landscape"
                fill
                priority
                className="object-cover brightness-[0.4]"
              />
            </motion.div>
            {/* Subtle floating particles/mist effect */}
            <div className="absolute inset-0 overflow-hidden">
              <motion.div
                initial={{ opacity: 0.1, x: "-100%" }}
                animate={{ opacity: [0.1, 0.2, 0.1], x: "100%" }}
                transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                className="absolute top-1/4 w-full h-1/3 bg-gradient-to-r from-transparent via-white/5 to-transparent blur-3xl"
              />
              <motion.div
                initial={{ opacity: 0.1, x: "100%" }}
                animate={{ opacity: [0.1, 0.15, 0.1], x: "-100%" }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear", delay: 5 }}
                className="absolute top-1/2 w-full h-1/4 bg-gradient-to-r from-transparent via-white/3 to-transparent blur-3xl"
              />
            </div>
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/90" />
          </motion.div>
        
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 text-center">
          <motion.div
            style={{ 
              y: useTransform(scrollYProgress, [0, 0.5], [0, -80]),
              opacity: useTransform(scrollYProgress, [0, 0.25], [1, 0])
            }}
          >
            <motion.h1 
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-4xl text-4xl sm:text-6xl font-light tracking-tight md:text-8xl lg:text-9xl text-balance px-2"
            >
              Serenity <span className="italic font-serif text-accent">Redefined</span>
            </motion.h1>
            <motion.p 
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 1.4, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 sm:mt-8 max-w-xl text-base sm:text-lg font-light tracking-wide opacity-70 mx-auto px-2"
            >
              A premium vacation sanctuary nestled within the lush gardens of Devanahalli, Bengaluru.
            </motion.p>
          </motion.div>
        </div>

        <motion.div 
          style={{ opacity: useTransform(scrollYProgress, [0, 0.05], [1, 0]) }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce opacity-40"
        >
          <ChevronRight className="rotate-90" size={24} />
        </motion.div>
      </section>

      {/* Villa Selection Section - Refined for better spacing */}
      <section id="villas-preview" className="relative z-10 py-16 sm:py-24 lg:py-48 bg-background">
        <div className="container mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="flex flex-col items-center"
          >
            {/* Elegant Tab Switcher */}
            <div className="relative flex gap-8 sm:gap-16 mb-12 sm:mb-24 before:absolute before:bottom-0 before:left-0 before:right-0 before:h-[1px] before:bg-foreground/5">
              {[1, 2].map((v) => (
                <button
                  key={v}
                  onClick={() => setActiveVilla(v as 1 | 2)}
                  className="relative pb-6 group"
                >
                  <span className={`text-xs uppercase tracking-[0.4em] font-bold transition-colors duration-500 ${
                    activeVilla === v ? "text-accent" : "text-foreground/30 group-hover:text-foreground/60"
                  }`}>
                    Villa No. {v}
                  </span>
                  {activeVilla === v && (
                    <motion.div 
                      layoutId="activeTab"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeVilla}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -40 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 items-center gap-0 lg:gap-20"
              >
                <div className="lg:col-span-7 relative aspect-[16/10] overflow-hidden group shadow-2xl">
                  <Image
                    src={currentVilla.image}
                    alt={currentVilla.name}
                    fill
                    className="object-cover transition-transform duration-[2s] group-hover:scale-105"
                  />
                  <div className="absolute inset-0 ring-1 ring-inset ring-foreground/10" />
                </div>
                
                <div className="lg:col-span-5 py-8 sm:py-12 lg:py-0 min-w-0">
                  <div className="space-y-8 sm:space-y-10">
                    <div className="space-y-4">
                      <motion.p 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-xs uppercase tracking-[0.3em] sm:tracking-[0.5em] text-accent font-bold"
                      >
                        {currentVilla.subtitle}
                      </motion.p>
                      <motion.h3 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="text-4xl sm:text-5xl lg:text-7xl font-serif leading-tight"
                      >
                        {currentVilla.name}
                      </motion.h3>
                      <motion.p 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 }}
                        className="text-lg font-light opacity-50 leading-relaxed max-w-md"
                      >
                        {currentVilla.desc}
                      </motion.p>
                    </div>
                    
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                      className="flex flex-col sm:flex-row items-start sm:items-center gap-8 pt-10 border-t border-foreground/5"
                    >
                      <div>
                        <p className="text-[10px] uppercase tracking-widest opacity-40 mb-1">Nightly rate from</p>
                        <p className="text-3xl font-light font-serif"><span className="text-accent">{priceOf(activeVilla, currentVilla.price)}</span></p>
                      </div>
                      <Link href={currentVilla.link} className="w-full sm:w-auto">
                        <Button className="w-full sm:w-auto rounded-none bg-accent text-accent-foreground px-12 py-8 uppercase tracking-[0.3em] text-[10px] font-bold hover:bg-accent/90 transition-all duration-500 shadow-xl group">
                          View Details
                          <ChevronRight size={14} className="ml-2 transition-transform group-hover:translate-x-1" />
                        </Button>
                      </Link>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Experience Section */}
      <section id="experience" className="relative z-10 bg-background overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 min-h-screen">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
              className="relative h-[60vh] lg:h-auto overflow-hidden"
            >
          <div className="grid grid-cols-2 grid-rows-2 h-full">
              {[
                { src: villa1Preview.image, alt: "Villa 1 exterior", label: "Villa 1 Sanctuary" },
                { src: villa2Preview.image, alt: "Villa 2 exterior", label: "Villa 2 Oasis" },
                { src: "/images/DSC01429-4-resized-1770219396997.jpg", alt: "Swimming pool", label: "Swimming Pool" },
                { src: "/images/DSC01222-resized-1770276539175.jpg", alt: "Living room", label: "Living Room" },
              ].map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: i * 0.15 }}
                    className="relative overflow-hidden group"
                  >
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  </motion.div>
                ))}
              </div>
          </motion.div>

          <motion.div
            initial={{ x: 60, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col justify-center px-4 sm:px-8 lg:px-20 py-12 sm:py-20 lg:py-32 space-y-8 sm:space-y-10 min-w-0"
          >
            <div className="space-y-6">
              <p className="text-xs tracking-[0.3em] sm:tracking-[0.4em] uppercase text-accent font-medium">The Experience</p>
              <h2 className="text-3xl sm:text-4xl md:text-6xl font-serif font-light leading-[1.1]">
                An escape into <br />
                <span className="text-accent italic">Lush Greenery</span>
              </h2>
            </div>
            
            <p className="text-base sm:text-lg font-light leading-relaxed opacity-60 max-w-lg">
              Hidden within an expanse of curated gardens, The Pine Loft offers a peaceful retreat for those seeking silence, elegance, and comfort. Every corner is designed to breathe, inspired by nature and refined luxury.
            </p>
            
            <div className="grid grid-cols-2 gap-4 sm:gap-6 pt-8 border-t border-foreground/10">
              {[
                { icon: Wifi, label: "High-Speed WiFi" },
                { icon: Tv, label: "Smart Entertainment" },
                { icon: Utensils, label: "Full Kitchen" },
                { icon: Coffee, label: "Premium Coffee" },
              ].map((item, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.1 * i }}
                  className="flex items-center gap-3 group cursor-default min-w-0"
                >
                  <div className="w-10 h-10 shrink-0 flex items-center justify-center bg-accent/10 group-hover:bg-accent transition-colors duration-300">
                    <item.icon size={16} className="text-accent group-hover:text-accent-foreground transition-colors" />
                  </div>
                  <span className="text-sm font-light tracking-wide break-words">{item.label}</span>
                </motion.div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4 w-full">
              <Link href="/villa/1" className="w-full sm:w-auto">
                <Button className="w-full sm:w-auto rounded-none bg-accent text-accent-foreground px-6 sm:px-10 py-6 hover:bg-accent/90 transition-all duration-500 uppercase tracking-[0.2em] text-[10px] font-bold">
                  Explore Villa 1
                </Button>
              </Link>
              <Link href="/villa/2" className="w-full sm:w-auto">
                <Button variant="outline" className="w-full sm:w-auto rounded-none border-foreground/20 px-6 sm:px-10 py-6 hover:bg-foreground hover:text-background transition-all duration-500 uppercase tracking-[0.2em] text-[10px]">
                  Explore Villa 2
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Private Villas Section */}
      <section id="villas" className="relative z-10 bg-card py-16 sm:py-24 lg:py-48">
        <div className="container mx-auto px-4 sm:px-8">
          <motion.div 
            initial={{ y: 40, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="mb-12 sm:mb-20 lg:mb-32 text-center"
          >
            <h3 className="text-xs tracking-[0.3em] sm:tracking-[0.5em] uppercase opacity-40 font-bold mb-4 sm:mb-6">Our Accommodations</h3>
            <h2 className="text-4xl sm:text-6xl md:text-8xl font-serif">Private Villas</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 sm:gap-16">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              whileHover={{ y: -12 }}
              className="group min-w-0"
            >
              <Link href="/villa/1" className="block cursor-pointer">
                <div className="relative aspect-[4/3] overflow-hidden mb-6 sm:mb-10 shadow-2xl">
                  <Image
                    src={villa1Preview.image}
                    alt="Villa No. 1"
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 sm:bottom-10 sm:left-10 text-white pr-4">
                    <p className="text-[10px] sm:text-xs uppercase tracking-[0.25em] sm:tracking-[0.4em] font-bold mb-2 sm:mb-4 text-accent">{villa1Preview.subtitle}</p>
                    <h4 className="text-2xl sm:text-4xl font-serif italic">{villa1Preview.name}</h4>
                  </div>
                  <div className="absolute top-3 right-3 sm:top-10 sm:right-10 bg-background/90 backdrop-blur-md px-3 py-2 sm:px-6 sm:py-3 border border-border/50 max-w-[calc(100%-1.5rem)]">
                    <p className="text-xs sm:text-sm font-medium tracking-wide whitespace-nowrap">From {priceOf(1, villa1Preview.price)}<span className="text-[10px] opacity-60 ml-1">/night</span></p>
                  </div>
                </div>
                <p className="max-w-md text-base sm:text-xl font-light opacity-50 group-hover:opacity-100 transition-opacity leading-relaxed mb-4 sm:mb-6">
                  {villa1Preview.desc}
                </p>
              </Link>
              <a
                href="/api/calendar/consult-villa-1.ics"
                download="pine-loft-villa-1-viewing.ics"
                className="inline-flex items-center gap-2 text-[10px] sm:text-xs uppercase tracking-[0.15em] sm:tracking-[0.25em] font-bold text-accent border border-accent/40 px-4 py-3 hover:bg-accent hover:text-accent-foreground transition-all duration-300"
              >
                <CalendarPlus size={14} className="shrink-0" />
                <span className="text-left">Add Villa 1 Viewing to Calendar</span>
              </a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.15 }}
              whileHover={{ y: -12 }}
              className="group min-w-0"
            >
              <Link href="/villa/2" className="block cursor-pointer">
                <div className="relative aspect-[4/3] overflow-hidden mb-6 sm:mb-10 shadow-2xl">
                  <Image
                    src={villa2Preview.image}
                    alt="Villa No. 2"
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 sm:bottom-10 sm:left-10 text-white pr-4">
                    <p className="text-[10px] sm:text-xs uppercase tracking-[0.25em] sm:tracking-[0.4em] font-bold mb-2 sm:mb-4 text-accent">{villa2Preview.subtitle}</p>
                    <h4 className="text-2xl sm:text-4xl font-serif italic">{villa2Preview.name}</h4>
                  </div>
                  <div className="absolute top-3 right-3 sm:top-10 sm:right-10 bg-background/90 backdrop-blur-md px-3 py-2 sm:px-6 sm:py-3 border border-border/50 max-w-[calc(100%-1.5rem)]">
                    <p className="text-xs sm:text-sm font-medium tracking-wide whitespace-nowrap">From {priceOf(2, villa2Preview.price)}<span className="text-[10px] opacity-60 ml-1">/night</span></p>
                  </div>
                </div>
                <p className="max-w-md text-base sm:text-xl font-light opacity-50 group-hover:opacity-100 transition-opacity leading-relaxed mb-4 sm:mb-6">
                  {villa2Preview.desc}
                </p>
              </Link>
              <a
                href="/api/calendar/consult-villa-2.ics"
                download="pine-loft-villa-2-viewing.ics"
                className="inline-flex items-center gap-2 text-[10px] sm:text-xs uppercase tracking-[0.15em] sm:tracking-[0.25em] font-bold text-accent border border-accent/40 px-4 py-3 hover:bg-accent hover:text-accent-foreground transition-all duration-300"
              >
                <CalendarPlus size={14} className="shrink-0" />
                <span className="text-left">Add Villa 2 Viewing to Calendar</span>
              </a>
            </motion.div>
          </div>
        </div>
      </section>

        {/* Facilities Section */}
        <section className="relative z-10 py-16 sm:py-24 lg:py-48 bg-background overflow-hidden">
          <motion.div 
            style={{ x: useTransform(scrollYProgress, [0.4, 1], [200, -200]) }}
            className="absolute top-0 left-0 max-w-none whitespace-nowrap opacity-[0.02] text-[25vw] font-bold select-none pointer-events-none hidden md:block"
            aria-hidden
          >
            LIFESTYLE • RECREATION • SERENITY • NATURE
          </motion.div>
          
          <div className="container mx-auto px-4 sm:px-8 relative z-10">
            <div className="flex flex-col md:flex-row gap-8 sm:gap-12 justify-between items-start md:items-end mb-12 sm:mb-20 lg:mb-32">
              <motion.div 
                initial={{ y: 40, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="max-w-2xl"
              >
                <h3 className="text-xs tracking-[0.3em] sm:tracking-[0.5em] uppercase opacity-40 font-bold mb-4 sm:mb-8">Facilities</h3>
                <h2 className="text-4xl sm:text-6xl md:text-8xl font-serif leading-tight">Beyond the <br /> <span className="text-accent italic">Living Space</span></h2>
              </motion.div>
              <motion.p 
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="max-w-xs text-sm sm:text-base font-light leading-relaxed opacity-50 pb-0 md:pb-6"
              >
                Our property is designed for active relaxation. From cycling trails to gaming lounges, rediscover your pace.
              </motion.p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-12 lg:gap-16">
              {[
                { title: "Cycling Trails", desc: "Explore the dewy mornings of Devanahalli on scenic trails.", img: "/images/ChatGPT-Image-Feb-5-2026-10_37_16-AM-1770276185397.png", icon: Bike },
                { title: "PS5 / Xbox Gaming", desc: "Unwind with the latest gaming consoles and titles.", img: "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?q=80&w=2070&auto=format&fit=crop", icon: Gamepad2 },
                { title: "Barbeque Area", desc: "Enjoy outdoor grilling under the stars.", img: "/images/ChatGPT-Image-Feb-5-2026-10_43_53-AM-1-1770276259198.png", icon: Flame },
                { title: "Swimming Pool", desc: "Take a refreshing dip in our pristine pool.", img: "/images/DSC01429-4-resized-1770219396997.jpg", icon: Waves },
                { title: "Board Games", desc: "Classic entertainment for memorable family moments.", img: "https://images.unsplash.com/photo-1632501641765-e568d28b0015?q=80&w=2070&auto=format&fit=crop", icon: Puzzle },
              { title: "Cricket & Badminton", desc: "Enjoy outdoor sports with equipment provided on-site.", img: "/images/WhatsApp-Image-2026-02-14-at-8.37.28-PM-2-1771343372701.jpeg", icon: Gamepad2 }
              ].map((item, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 60 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.8, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] }}
                  className="group cursor-pointer min-w-0"
                >
                  <div className="relative aspect-square overflow-hidden mb-6 sm:mb-10 shadow-2xl">
                    <Image src={item.img} alt={item.title} fill className="object-cover transition-transform duration-1000 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                    <div className="absolute top-4 left-4 sm:top-6 sm:left-6 w-10 h-10 sm:w-12 sm:h-12 bg-background/90 backdrop-blur-sm flex items-center justify-center">
                      <item.icon size={20} className="text-accent" />
                    </div>
                  </div>
                  <h4 className="text-xl sm:text-2xl font-serif mb-2 sm:mb-3 group-hover:text-accent transition-colors duration-300">{item.title}</h4>
                  <p className="text-sm sm:text-base font-light opacity-40 leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

      {/* Location Section - Second Last */}
      <section id="location" className="relative z-10 py-16 sm:py-24 lg:py-48 bg-card overflow-x-hidden">
        <div className="container mx-auto px-4 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12 sm:mb-20 lg:mb-32"
          >
            <p className="text-xs uppercase tracking-[0.3em] sm:tracking-[0.5em] text-accent mb-4 sm:mb-6 font-bold">Our Location</p>
            <h2 className="text-3xl sm:text-5xl md:text-8xl font-serif px-2">Devanahalli, <span className="italic text-accent">Bengaluru</span></h2>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 sm:gap-16 lg:gap-24 mb-16 sm:mb-24 lg:mb-48">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="space-y-8 sm:space-y-12 min-w-0"
            >
              <h3 className="text-3xl sm:text-4xl lg:text-5xl font-serif leading-tight">Where Nature Meets <br /><span className="text-accent italic">Convenience</span></h3>
              <div className="space-y-6 sm:space-y-8 text-base sm:text-xl font-light opacity-60 leading-relaxed max-w-xl">
                <p>
                  The Pine Loft is situated within Orchid Nirvana, a thoughtfully planned residential community 
                  in Devanahalli&apos;s North Campus Road. Surrounded by curated gardens and pine groves, our villas 
                  offer a sanctuary that feels miles away from the city bustle.
                </p>
                <p>
                  Kempegowda International Airport is just a 15-minute drive, 
                  making us the ideal base for business travelers or those catching early flights. The historic 
                  Devanahalli town, with its 500-year-old fort, is just around the corner.
                </p>
              </div>
              <div className="p-6 sm:p-12 bg-background/50 border border-border/50 backdrop-blur-sm">
                <p className="text-xs font-bold uppercase tracking-[0.3em] mb-4 sm:mb-6 opacity-40">Full Address</p>
                <p className="text-base sm:text-xl font-light leading-relaxed break-words">
                  Plot no. 22, Orchid Nirvana, Cambridge North Campus Rd, Devanahalli, Bengaluru, Karnataka 562110
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="space-y-4 sm:space-y-8 min-w-0"
            >
              {[
                { icon: Plane, label: "From Airport", desc: "15 minutes via NH44. Head towards Devanahalli town." },
                { icon: Train, label: "From City Station", desc: "45 minutes via Bellary Road (NH7). Fast connections available." },
                { icon: Car, label: "From City Center", desc: "50-60 minutes. Best route via Hebbal flyover." }
              ].map((item, i) => (
                <motion.div 
                  key={i}
                  whileHover={{ x: 10, backgroundColor: "rgba(var(--accent), 0.02)" }}
                  className="flex items-start gap-4 sm:gap-8 p-5 sm:p-10 bg-background border border-border/50 transition-all cursor-default group"
                >
                  <div className="w-12 h-12 sm:w-16 sm:h-16 shrink-0 flex items-center justify-center bg-accent/5 group-hover:bg-accent transition-colors duration-500">
                    <item.icon className="text-accent group-hover:text-accent-foreground transition-colors duration-500" size={24} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xl sm:text-2xl font-serif mb-2 group-hover:text-accent transition-colors duration-500">{item.label}</h4>
                    <p className="text-sm sm:text-base opacity-50 font-light leading-relaxed">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {nearbyAttractions.map((attraction, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="bg-background border border-border/50 group hover:border-accent/30 transition-all duration-500 overflow-hidden min-w-0"
                >
                  <div className="relative h-48 overflow-hidden">
                    <Image 
                      src={attraction.image} 
                      alt={attraction.name} 
                      fill 
                      className="object-cover transition-transform duration-700 group-hover:scale-110" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                      <div className="w-10 h-10 shrink-0 bg-background/90 backdrop-blur-sm flex items-center justify-center">
                        <attraction.icon size={18} className="text-accent" />
                      </div>
                      <div className="text-right text-white">
                        <p className="text-sm font-medium">{attraction.distance}</p>
                        <p className="text-xs opacity-70 flex items-center gap-1 justify-end">
                          <Clock size={10} /> {attraction.time}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="p-5 sm:p-8">
                    <h4 className="text-lg sm:text-xl font-serif mb-3 group-hover:text-accent transition-colors duration-500">{attraction.name}</h4>
                    <p className="text-sm font-light opacity-50 leading-relaxed">{attraction.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
        </div>
      </section>

      {/* Testimonials Section - Last Section */}
      <section id="testimonials" className="relative z-10 py-16 sm:py-24 lg:py-48 bg-background overflow-x-hidden">
        <div className="container mx-auto px-4 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12 sm:mb-20 lg:mb-32"
          >
            <p className="text-xs uppercase tracking-[0.3em] sm:tracking-[0.5em] text-accent mb-4 sm:mb-6 font-bold">Guest Voices</p>
            <h2 className="text-3xl sm:text-5xl md:text-8xl font-serif px-2">Stories of <span className="italic text-accent">Serenity</span></h2>
          </motion.div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 md:gap-8 mb-16 sm:mb-24 lg:mb-32">
              {guestStats.map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-card p-4 sm:p-8 md:p-12 border border-border/50 text-center hover:border-accent/30 transition-all duration-500 shadow-sm min-w-0"
                >
                  <p className="text-2xl sm:text-4xl md:text-5xl font-serif text-accent mb-2 sm:mb-3 break-words">{stat.value}</p>
                  <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.3em] opacity-40 font-bold leading-snug">{stat.label}</p>
                </motion.div>
              ))}
            </div>

            {/* Google Reviews - Elfsight Widget */}
              <div className="mb-16 sm:mb-32 overflow-x-hidden max-w-full">
                <div className="elfsight-app-e2948864-f14e-4004-9fb8-53d4cb707e41 max-w-full" data-elfsight-app-lazy></div>
              </div>
          </div>
        </section>

      {/* Footer */}
      <footer className="relative z-10 bg-background border-t border-foreground/10 py-16 sm:py-24 pb-28 sm:pb-24">
        <div className="container mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 sm:gap-16">
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <div className="text-2xl font-bold tracking-[0.2em] uppercase">The Pine Loft</div>
              <p className="text-sm font-light opacity-50 leading-relaxed max-w-xs">
                Plot no. 22, Orchid Nirvana Cambridge North Campus Rd, Devanahalli, Bengaluru, Karnataka.
              </p>
            </motion.div>
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="space-y-12"
              >
                <div className="space-y-6">
                  <h5 className="text-xs uppercase tracking-widest font-bold opacity-30">Get in Touch</h5>
                  <ContactForm />
                </div>
                <div className="space-y-4">
                  <h5 className="text-xs uppercase tracking-widest font-bold opacity-30">Contact Us</h5>
                  <div className="space-y-3">
                    <a href="tel:+919845326027" className="flex items-center gap-3 text-base sm:text-lg font-light hover:text-accent transition-colors group min-w-0">
                      <Phone size={18} className="text-accent shrink-0" />
                      <span className="underline underline-offset-8 break-all">+91 98453 26027</span>
                    </a>
                    <a href="mailto:thepineloftblr@gmail.com" className="flex items-center gap-3 text-base sm:text-lg font-light hover:text-accent transition-colors group min-w-0">
                      <Mail size={18} className="text-accent shrink-0" />
                      <span className="underline underline-offset-8 break-all">thepineloftblr@gmail.com</span>
                    </a>
                  </div>
                </div>
              </motion.div>
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="space-y-6 flex flex-col items-start md:items-end"
            >
              <h5 className="text-xs uppercase tracking-widest font-bold opacity-30">Social</h5>
                <div className="flex gap-6 text-sm font-light opacity-60">
                  <a href="#" className="hover:opacity-100 hover:text-accent transition-all">Instagram</a>
                </div>
            </motion.div>
          </div>
          <div className="mt-12 sm:mt-24 pt-8 border-t border-foreground/5 flex flex-col sm:flex-row gap-2 justify-between items-start sm:items-center text-[10px] uppercase tracking-widest opacity-30">
            <span>© 2024 The Pine Loft</span>
            <span>Made with Serenity</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
