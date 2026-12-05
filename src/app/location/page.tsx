"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, MapPin, Clock, Plane, Train, Car, Coffee, ShoppingBag, Utensils, Trees, Building2, Landmark } from "lucide-react";

const nearbyAttractions = [
  {
    name: "Kempegowda International Airport",
    distance: "8 km",
    time: "15 min",
    icon: Plane,
    description: "Bengaluru's main international airport, offering connections worldwide"
  },
  {
    name: "Nandi Hills",
    distance: "35 km",
    time: "45 min",
    icon: Trees,
    description: "Ancient hilltop fortress famous for sunrise views and cycling"
  },
  {
    name: "ISKCON Temple Bangalore",
    distance: "40 km",
    time: "55 min",
    icon: Landmark,
    description: "One of the largest ISKCON temples in the world"
  },
  {
    name: "Devanahalli Fort",
    distance: "3 km",
    time: "8 min",
    icon: Building2,
    description: "Historic birthplace of Tipu Sultan, dating back to 1501"
  },
  {
    name: "Elements Mall",
    distance: "12 km",
    time: "20 min",
    icon: ShoppingBag,
    description: "Premium shopping destination near the airport"
  },
  {
    name: "Bhoga Nandeeshwara Temple",
    distance: "25 km",
    time: "35 min",
    icon: Landmark,
    description: "9th-century Chola-era temple at the foothills of Nandi Hills"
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

export default function LocationPage() {
  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <nav className="fixed top-0 z-50 w-full px-4 sm:px-8 py-4 sm:py-6 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 min-w-0">
          <Link href="/" className="flex items-center gap-2 sm:gap-3 text-foreground hover:text-accent transition-colors shrink-0">
            <ArrowLeft size={20} />
            <span className="text-xs sm:text-sm uppercase tracking-widest hidden sm:inline">Back to Home</span>
            <span className="text-xs uppercase tracking-widest sm:hidden">Home</span>
          </Link>
          <div className="text-sm sm:text-xl font-bold tracking-[0.12em] sm:tracking-[0.2em] uppercase truncate">The Pine Loft</div>
        </div>
      </nav>

      <section className="relative h-[60vh] sm:h-[70vh] overflow-hidden">
        <motion.div
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2 }}
          className="absolute inset-0"
        >
          <Image
            src="https://images.unsplash.com/photo-1596176530529-78163a4f7af2?q=80&w=2071&auto=format&fit=crop"
            alt="Devanahalli landscape"
            fill
            className="object-cover brightness-[0.35]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-background" />
        </motion.div>

        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4 sm:px-8 pt-20 text-white">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-xs uppercase tracking-[0.3em] sm:tracking-[0.4em] text-accent mb-4"
          >
            Our Location
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-3xl sm:text-5xl md:text-7xl font-serif mb-4 sm:mb-6 px-2"
          >
            Devanahalli, <span className="italic text-accent">Bengaluru</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.85 }}
            transition={{ delay: 0.5 }}
            className="text-sm sm:text-lg font-light max-w-2xl px-2"
          >
            Nestled in the historic township of Devanahalli, just minutes from Bangalore International Airport, 
            The Pine Loft offers the perfect blend of accessibility and escape.
          </motion.p>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-12 sm:py-24 pb-28 sm:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-16 mb-16 sm:mb-32 w-full"
        >
          <div className="min-w-0 w-full">
            <h2 className="text-3xl sm:text-4xl font-serif mb-6 sm:mb-8">Where Nature Meets <span className="text-accent italic">Convenience</span></h2>
            <div className="space-y-6 text-base sm:text-lg font-light opacity-70 leading-relaxed">
              <p>
                The Pine Loft is situated within Orchid Nirvana, a thoughtfully planned residential community 
                in Devanahalli&apos;s North Campus Road. Surrounded by curated gardens and pine groves, our villas 
                offer a sanctuary that feels miles away from the city bustle.
              </p>
              <p>
                Yet, convenience is never compromised. Kempegowda International Airport is just a 15-minute drive, 
                making us the ideal base for business travelers or those catching early flights. The historic 
                Devanahalli town, with its 500-year-old fort and local markets, is just around the corner.
              </p>
              <p>
                Weekend explorers will find Nandi Hills—Karnataka&apos;s beloved sunrise destination—less than an 
                hour away. The scenic drive through eucalyptus-lined roads makes the journey as memorable as 
                the destination.
              </p>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="bg-card border border-border p-4 sm:p-8 min-w-0 w-full max-w-full overflow-hidden"
          >
            <div className="flex items-center gap-3 mb-6 sm:mb-8">
              <MapPin className="text-accent shrink-0" size={24} />
              <h3 className="text-lg sm:text-xl font-serif">Getting Here</h3>
            </div>

            <div className="space-y-4 sm:space-y-6">
              <div className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 bg-background/50 border border-border/50 hover:border-accent/30 transition-all cursor-default">
                <Plane className="text-accent mt-1 shrink-0" size={20} />
                <div className="min-w-0">
                  <h4 className="font-medium mb-1">From Airport</h4>
                  <p className="text-sm opacity-60">15 minutes via NH44. Head towards Devanahalli town, take North Campus Road.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 bg-background/50 border border-border/50 hover:border-accent/30 transition-all cursor-default">
                <Train className="text-accent mt-1 shrink-0" size={20} />
                <div className="min-w-0">
                  <h4 className="font-medium mb-1">From Bangalore City Railway Station</h4>
                  <p className="text-sm opacity-60">45 minutes via Bellary Road (NH7). Airport metro line coming soon.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 bg-background/50 border border-border/50 hover:border-accent/30 transition-all cursor-default">
                <Car className="text-accent mt-1 shrink-0" size={20} />
                <div className="min-w-0">
                  <h4 className="font-medium mb-1">From MG Road / City Center</h4>
                  <p className="text-sm opacity-60">50-60 minutes depending on traffic. Best route via Hebbal flyover.</p>
                </div>
              </div>
            </div>

            <div className="mt-8 p-6 bg-accent/5 border border-accent/20">
              <p className="text-sm font-medium mb-2">Full Address</p>
              <p className="text-sm opacity-70">
                Plot no. 22, Orchid Nirvana<br />
                Cambridge North Campus Rd<br />
                Devanahalli, Bengaluru<br />
                Karnataka 562110
              </p>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mb-16 sm:mb-32"
        >
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 sm:mb-12 gap-4">
            <div>
              <h3 className="text-xs uppercase tracking-[0.3em] sm:tracking-[0.4em] opacity-50 mb-4">Explore the Area</h3>
              <h2 className="text-3xl sm:text-4xl font-serif">Nearby <span className="text-accent italic">Attractions</span></h2>
            </div>
            <p className="text-sm opacity-50 max-w-xs mt-4 md:mt-0">
              From ancient temples to modern shopping, discover what lies beyond our gates.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {nearbyAttractions.map((attraction, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -10, scale: 1.02 }}
                className="bg-card border border-border p-6 group hover:border-accent/50 transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-4">
                  <motion.div
                    whileHover={{ rotate: 15, scale: 1.1 }}
                    className="w-12 h-12 bg-accent/10 flex items-center justify-center group-hover:bg-accent transition-colors"
                  >
                    <attraction.icon size={20} className="text-accent group-hover:text-accent-foreground transition-colors" />
                  </motion.div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-accent">{attraction.distance}</p>
                    <p className="text-xs opacity-50 flex items-center gap-1 justify-end">
                      <Clock size={10} /> {attraction.time}
                    </p>
                  </div>
                </div>
                <h4 className="text-lg font-medium mb-2 group-hover:text-accent transition-colors">{attraction.name}</h4>
                <p className="text-sm font-light opacity-60">{attraction.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mb-16 sm:mb-32"
        >
          <h3 className="text-xs uppercase tracking-[0.3em] sm:tracking-[0.4em] opacity-50 mb-4">Local Highlights</h3>
          <h2 className="text-3xl sm:text-4xl font-serif mb-8 sm:mb-12">Discover <span className="text-accent italic">Devanahalli</span></h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {localHighlights.map((highlight, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.15 }}
                whileHover={{ scale: 1.02 }}
                className="flex gap-6 p-6 bg-card/50 border border-border hover:border-accent/30 transition-all"
              >
                <div className="w-1 bg-accent/30 group-hover:bg-accent transition-colors" />
                <div>
                  <h4 className="text-xl font-serif mb-3 text-accent">{highlight.title}</h4>
                  <p className="text-sm font-light opacity-70 leading-relaxed">{highlight.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mb-16 sm:mb-32"
        >
          <div className="flex items-center gap-3 mb-8 sm:mb-12">
            <Utensils className="text-accent shrink-0" size={24} />
            <h2 className="text-2xl sm:text-3xl font-serif">Dining Nearby</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {diningOptions.map((dining, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -8 }}
                className="p-6 border border-border hover:border-accent/50 transition-all group"
              >
                <div className="flex items-center gap-2 mb-3">
                  <Coffee size={16} className="text-accent" />
                  <span className="text-xs uppercase tracking-widest opacity-50">{dining.cuisine}</span>
                </div>
                <h4 className="text-lg font-medium mb-2 group-hover:text-accent transition-colors">{dining.name}</h4>
                <p className="text-sm font-light opacity-60 mb-4">{dining.description}</p>
                <p className="text-xs text-accent">{dining.distance} away</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative overflow-hidden"
        >
          <div className="bg-card border border-border p-6 sm:p-12 md:p-16">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
              <div className="min-w-0">
                <h3 className="text-xs uppercase tracking-[0.3em] sm:tracking-[0.4em] opacity-50 mb-4">Climate & Best Time</h3>
                <h2 className="text-3xl sm:text-4xl font-serif mb-6">When to <span className="text-accent italic">Visit</span></h2>
                <div className="space-y-4 text-sm font-light opacity-70 leading-relaxed">
                  <p>
                    Devanahalli enjoys Bangalore&apos;s pleasant climate year-round, with temperatures 
                    rarely exceeding 35°C or dropping below 15°C.
                  </p>
                  <p>
                    <strong className="text-accent opacity-100">October to February</strong> offers the most 
                    comfortable weather, perfect for outdoor activities and Nandi Hills sunrise trips.
                  </p>
                  <p>
                    <strong className="text-accent opacity-100">March to May</strong> is warmer but ideal for 
                    those seeking a quiet retreat with fewer tourists.
                  </p>
                  <p>
                    <strong className="text-accent opacity-100">June to September</strong> brings monsoon showers, 
                    transforming the landscape into lush green—perfect for nature lovers.
                  </p>
                </div>
              </div>

              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="grid grid-cols-2 gap-4"
              >
                {[
                  { label: "Avg. Temperature", value: "24°C" },
                  { label: "Elevation", value: "914m" },
                  { label: "Best Season", value: "Oct-Feb" },
                  { label: "Rainfall", value: "830mm/yr" }
                ].map((stat, i) => (
                  <motion.div
                    key={i}
                    whileHover={{ scale: 1.05, y: -5 }}
                    className="bg-background/50 border border-border p-6 text-center hover:border-accent/50 transition-all"
                  >
                    <p className="text-3xl font-serif text-accent mb-1">{stat.value}</p>
                    <p className="text-xs uppercase tracking-widest opacity-50">{stat.label}</p>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="mt-24 text-center"
        >
          <h3 className="text-3xl font-serif mb-4">Ready to Experience Devanahalli?</h3>
          <p className="text-lg font-light opacity-60 mb-8">
            Book your stay at The Pine Loft and discover the perfect balance of nature and accessibility.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/villa/1">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-accent text-accent-foreground px-10 py-4 uppercase tracking-[0.2em] text-xs font-bold hover:bg-accent/90 transition-all"
              >
                View Villa 1
              </motion.button>
            </Link>
            <Link href="/villa/2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="border border-foreground/20 px-10 py-4 uppercase tracking-[0.2em] text-xs font-medium hover:bg-foreground hover:text-background transition-all"
              >
                View Villa 2
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
