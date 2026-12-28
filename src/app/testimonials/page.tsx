"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Star, Quote, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

const testimonials = [
  {
    id: 1,
    name: "Priya Sharma",
    location: "Mumbai",
    date: "December 2024",
    rating: 5,
    title: "A hidden gem near Bangalore",
    text: "We spent a wonderful weekend at Villa 1. The cedar interiors were absolutely stunning, and waking up to birdsong was magical. The attention to detail in every corner of the villa made us feel truly special. Will definitely be back!",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop",
    villa: "Villa 1",
    stayDuration: "3 nights"
  },
  {
    id: 2,
    name: "Rahul & Meera Krishnan",
    location: "Chennai",
    date: "November 2024",
    rating: 5,
    title: "Perfect anniversary escape",
    text: "The Pine Loft exceeded all our expectations. Villa 2's contemporary design combined with the serene garden views created the perfect romantic getaway. The private deck was our favorite spot for morning coffee and evening sunsets.",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop",
    villa: "Villa 2",
    stayDuration: "4 nights"
  },
  {
    id: 3,
    name: "Ananya Reddy",
    location: "Hyderabad",
    date: "October 2024",
    rating: 5,
    title: "Work from paradise",
    text: "Needed a peaceful place to work remotely for a week and The Pine Loft was ideal. High-speed WiFi, quiet surroundings, and the ability to take breaks cycling through the trails made it a productive and refreshing experience.",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200&auto=format&fit=crop",
    villa: "Villa 1",
    stayDuration: "7 nights"
  },
  {
    id: 4,
    name: "The Mehta Family",
    location: "Delhi",
    date: "September 2024",
    rating: 5,
    title: "Family bonding at its best",
    text: "Traveled with our parents and kids for a multigenerational trip. The spacious villa accommodated everyone comfortably, and there were activities for all ages—tennis for the teens, peaceful gardens for grandparents, and the pool for everyone!",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=200&auto=format&fit=crop",
    villa: "Villa 2",
    stayDuration: "5 nights"
  },
  {
    id: 5,
    name: "Vikram Iyer",
    location: "Bangalore",
    date: "August 2024",
    rating: 5,
    title: "A staycation I'll never forget",
    text: "Living in Bangalore, I never thought I'd find such tranquility so close to home. The Pine Loft is just 30 minutes from the airport but feels worlds away. The architecture, the gardens, the silence—absolutely therapeutic.",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop",
    villa: "Villa 1",
    stayDuration: "2 nights"
  },
  {
    id: 6,
    name: "Sarah & James Mitchell",
    location: "London, UK",
    date: "July 2024",
    rating: 5,
    title: "International visitors impressed",
    text: "We're frequent travelers and have stayed at luxury properties worldwide. The Pine Loft stands out for its unique blend of Indian hospitality and world-class amenities. The curated experience was simply exceptional.",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop",
    villa: "Villa 2",
    stayDuration: "6 nights"
  }
];

const stats = [
  { value: "4.9", label: "Average Rating" },
  { value: "200+", label: "Happy Guests" },
  { value: "98%", label: "Would Return" },
  { value: "150+", label: "5-Star Reviews" }
];

export default function TestimonialsPage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [filter, setFilter] = useState<"all" | "Villa 1" | "Villa 2">("all");

  const filteredTestimonials = filter === "all" 
    ? testimonials 
    : testimonials.filter(t => t.villa === filter);

  const nextTestimonial = () => {
    setActiveIndex((prev) => (prev + 1) % filteredTestimonials.length);
  };

  const prevTestimonial = () => {
    setActiveIndex((prev) => (prev - 1 + filteredTestimonials.length) % filteredTestimonials.length);
  };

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

      <main className="pt-24 sm:pt-32 pb-28 sm:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12 sm:mb-20"
          >
            <motion.p 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xs uppercase tracking-[0.3em] sm:tracking-[0.4em] text-accent mb-4"
            >
              Guest Voices
            </motion.p>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-3xl sm:text-5xl md:text-7xl font-serif mb-4 sm:mb-6 px-2"
            >
              Stories of <span className="italic text-accent">Serenity</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              transition={{ delay: 0.4 }}
              className="text-base sm:text-lg font-light max-w-2xl mx-auto"
            >
              Discover what our guests have to say about their experiences at The Pine Loft. 
              Each story is a testament to the tranquility and luxury that awaits you.
            </motion.p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 mb-12 sm:mb-20"
          >
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 + i * 0.1 }}
                whileHover={{ y: -5, scale: 1.02 }}
                className="bg-card p-4 sm:p-8 border border-border text-center hover:border-accent/50 transition-all duration-300 min-w-0"
              >
                <p className="text-2xl sm:text-4xl font-serif text-accent mb-2 break-words">{stat.value}</p>
                <p className="text-[9px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-widest opacity-50 leading-snug">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="mb-20"
          >
            <div className="flex flex-col md:flex-row items-center justify-between mb-12">
              <h2 className="text-3xl font-serif mb-6 md:mb-0">Featured Review</h2>
              <div className="flex gap-4">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={prevTestimonial}
                  className="w-12 h-12 border border-border flex items-center justify-center hover:bg-accent hover:border-accent hover:text-accent-foreground transition-all"
                >
                  <ChevronLeft size={20} />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={nextTestimonial}
                  className="w-12 h-12 border border-border flex items-center justify-center hover:bg-accent hover:border-accent hover:text-accent-foreground transition-all"
                >
                  <ChevronRight size={20} />
                </motion.button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={filteredTestimonials[activeIndex]?.id}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.5 }}
                className="bg-card border border-border p-5 sm:p-8 md:p-12 relative overflow-hidden"
              >
                <Quote className="absolute top-4 right-4 sm:top-8 sm:right-8 text-accent/10" size={80} />
                <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-12">
                  <div className="flex flex-col items-center md:items-start">
                    <motion.div 
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.2 }}
                      className="relative w-24 h-24 rounded-full overflow-hidden mb-4 border-2 border-accent"
                    >
                      <Image
                        src={filteredTestimonials[activeIndex]?.image || ""}
                        alt={filteredTestimonials[activeIndex]?.name || ""}
                        fill
                        className="object-cover"
                      />
                    </motion.div>
                    <h4 className="text-lg font-medium">{filteredTestimonials[activeIndex]?.name}</h4>
                    <p className="text-sm opacity-50">{filteredTestimonials[activeIndex]?.location}</p>
                    <div className="flex gap-1 mt-3">
                      {[...Array(filteredTestimonials[activeIndex]?.rating || 0)].map((_, i) => (
                        <Star key={i} size={14} className="fill-accent text-accent" />
                      ))}
                    </div>
                    <div className="mt-4 pt-4 border-t border-border w-full">
                      <p className="text-xs opacity-50 mb-1">{filteredTestimonials[activeIndex]?.date}</p>
                      <p className="text-xs text-accent">{filteredTestimonials[activeIndex]?.villa} • {filteredTestimonials[activeIndex]?.stayDuration}</p>
                    </div>
                  </div>
                  <div className="md:col-span-2 flex flex-col justify-center">
                    <h3 className="text-2xl font-serif mb-6 text-accent">&ldquo;{filteredTestimonials[activeIndex]?.title}&rdquo;</h3>
                    <p className="text-lg font-light leading-relaxed opacity-70">
                      {filteredTestimonials[activeIndex]?.text}
                    </p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="flex justify-center gap-2 mt-6">
              {filteredTestimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveIndex(i)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    activeIndex === i ? "bg-accent w-6" : "bg-foreground/20 hover:bg-foreground/40"
                  }`}
                />
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex flex-col md:flex-row items-center justify-between mb-12">
              <h2 className="text-3xl font-serif mb-6 md:mb-0">All Reviews</h2>
              <div className="flex flex-wrap gap-2 p-1 bg-card border border-border w-full md:w-auto">
                {["all", "Villa 1", "Villa 2"].map((f) => (
                  <button
                    key={f}
                    onClick={() => { setFilter(f as typeof filter); setActiveIndex(0); }}
                    className={`flex-1 md:flex-none px-3 sm:px-6 py-2 text-[10px] sm:text-xs uppercase tracking-widest whitespace-nowrap transition-all ${
                      filter === f ? "bg-accent text-accent-foreground" : "hover:bg-foreground/5"
                    }`}
                  >
                    {f === "all" ? "All Villas" : f}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTestimonials.map((testimonial, i) => (
                <motion.div
                  key={testimonial.id}
                  initial={{ opacity: 0, y: 30, scale: 0.95 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  whileHover={{ y: -10, scale: 1.02 }}
                  className="bg-card border border-border p-8 group hover:border-accent/50 transition-all duration-300 cursor-pointer"
                >
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-4">
                      <div className="relative w-12 h-12 rounded-full overflow-hidden border border-border group-hover:border-accent transition-colors">
                        <Image
                          src={testimonial.image}
                          alt={testimonial.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <h4 className="font-medium text-sm">{testimonial.name}</h4>
                        <p className="text-xs opacity-50">{testimonial.location}</p>
                      </div>
                    </div>
                    <div className="flex gap-0.5">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} size={12} className="fill-accent text-accent" />
                      ))}
                    </div>
                  </div>
                  <h3 className="font-serif text-lg mb-3 group-hover:text-accent transition-colors">&ldquo;{testimonial.title}&rdquo;</h3>
                  <p className="text-sm font-light opacity-60 leading-relaxed line-clamp-3 mb-4">
                    {testimonial.text}
                  </p>
                  <div className="flex items-center justify-between pt-4 border-t border-border">
                    <span className="text-xs text-accent">{testimonial.villa}</span>
                    <span className="text-xs opacity-40">{testimonial.date}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="mt-16 sm:mt-24 bg-accent/5 border border-accent/20 p-6 sm:p-12 text-center"
          >
            <h3 className="text-3xl font-serif mb-4">Share Your Experience</h3>
            <p className="text-lg font-light opacity-60 mb-8 max-w-xl mx-auto">
              Stayed at The Pine Loft? We&apos;d love to hear about your experience. 
              Your story helps future guests discover their perfect getaway.
            </p>
            <motion.a
              href="mailto:reviews@thepineloft.com?subject=My Stay at The Pine Loft"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-block bg-accent text-accent-foreground px-10 py-4 uppercase tracking-[0.2em] text-xs font-bold hover:bg-accent/90 transition-all"
            >
              Write a Review
            </motion.a>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
