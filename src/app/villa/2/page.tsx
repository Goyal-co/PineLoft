"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Bed, Bath, Gamepad2, Tv, Sun, Wifi, Wind, Waves, Sofa, Coffee, Car, UtensilsCrossed, Calendar, Users, Clock } from "lucide-react";
import { useState } from "react";

import BookingForm from "@/components/BookingForm";
import AddToCalendar from "@/components/AddToCalendar";

const villa2Images = [
  "/images/DSC05877-resized-1766657893555.jpg",
  "/images/DSC05775-resized-1766657893563.jpg",
  "/images/DSC05838-resized-1766657893552.jpg",
  "/images/DSC05835-resized-1766657893555.jpg",
  "/images/DSC05793-resized-1766657893560.jpg",
  "/images/DSC05817-resized-1766657893547.jpg",
];

const villa2Amenities = [
  { icon: Bed, label: "2 Bedrooms", desc: "King beds with luxury mattresses" },
  { icon: Bath, label: "2 Bathrooms", desc: "Spa-inspired with premium fixtures" },
  { icon: Gamepad2, label: "PS5 Console", desc: "Gaming setup with 75\" display" },
  { icon: Tv, label: "75\" Smart TV", desc: "Dolby Atmos sound system" },
  { icon: Sun, label: "Sunset Balcony", desc: "Private viewing deck" },
  { icon: Wifi, label: "Fiber WiFi", desc: "High-speed streaming ready" },
  { icon: Wind, label: "Air Conditioning", desc: "Individual room control" },
  { icon: Waves, label: "Pool Access", desc: "Shared infinity pool" },
  { icon: Sofa, label: "Designer Lounge", desc: "Contemporary furnishings" },
  { icon: Coffee, label: "Espresso Machine", desc: "Barista-grade coffee" },
  { icon: Car, label: "Private Parking", desc: "Secure covered parking" },
  { icon: UtensilsCrossed, label: "Outdoor Dining", desc: "Al fresco dining area" },
];

export default function Villa2Page() {
  const [selectedImage, setSelectedImage] = useState(0);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(2);

  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 z-50 w-full px-8 py-6 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 text-foreground hover:text-accent transition-colors">
            <ArrowLeft size={20} />
            <span className="text-sm uppercase tracking-widest">Back to Home</span>
          </Link>
          <div className="text-xl font-bold tracking-[0.2em] uppercase">The Pine Loft</div>
        </div>
      </nav>

      <main className="pt-28 pb-24">
        <div className="max-w-7xl mx-auto px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mb-12"
          >
            <p className="text-xs uppercase tracking-[0.4em] text-accent mb-4">Private Oasis</p>
            <h1 className="text-5xl md:text-7xl font-serif mb-6">Villa No. 2</h1>
            <p className="text-xl font-light opacity-60 max-w-2xl">
              Where contemporary design meets golden hour magic. A modern retreat 
              offering sunset vistas, entertainment luxuries, and curated comfort.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-24">
            <div className="lg:col-span-2 space-y-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="relative aspect-[16/10] overflow-hidden cursor-pointer group"
              >
                <Image
                  src={villa2Images[selectedImage]}
                  alt="Villa 2 Main"
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </motion.div>
              
              <div className="grid grid-cols-6 gap-2">
                {villa2Images.map((img, i) => (
                  <motion.button
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.3 + i * 0.05 }}
                    onClick={() => setSelectedImage(i)}
                    className={`relative aspect-square overflow-hidden transition-all duration-300 ${
                      selectedImage === i ? "ring-2 ring-accent" : "opacity-60 hover:opacity-100"
                    }`}
                  >
                    <Image src={img} alt={`Villa 2 - ${i + 1}`} fill className="object-cover" />
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <BookingForm
                villaId="2e959d55-8da9-46f1-8efa-e26d4a41b39f"
                villaName="Villa No. 2"
                pricePerNight={14000}
              />
              <div className="pt-2">
                <p className="text-xs uppercase tracking-widest opacity-50 mb-3">Schedule a Consultation</p>
                <AddToCalendar villaNumber={2} />
                <p className="text-xs opacity-40 mt-2">Works with Google, Apple & Outlook</p>
              </div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="mb-24"
          >
            <h2 className="text-3xl font-serif mb-12">About This Villa</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-6">
                <p className="text-lg font-light opacity-70 leading-relaxed">
                  Villa No. 2 celebrates modern living with a design philosophy that embraces light, 
                  space, and the spectacular Devanahalli sunsets. Large windows and a private balcony 
                  are positioned to capture the golden hour in all its glory.
                </p>
                <p className="text-lg font-light opacity-70 leading-relaxed">
                  The interiors feature contemporary furnishings and a curated color palette that 
                  complements the surrounding landscape. A dedicated entertainment zone with PS5 and 
                  a 75" display makes this the perfect retreat for those who want both relaxation and fun.
                </p>
              </div>
              <div className="space-y-6">
                <p className="text-lg font-light opacity-70 leading-relaxed">
                  The outdoor dining area extends your living space into nature, while shared access 
                  to the infinity pool offers a refreshing escape. Two bedrooms with premium king beds 
                  ensure restful nights after eventful days.
                </p>
                <div className="grid grid-cols-3 gap-4 pt-6 border-t border-border">
                  <div className="text-center">
                    <p className="text-3xl font-serif text-accent">2,000</p>
                    <p className="text-xs uppercase tracking-widest opacity-50 mt-1">Sq. Ft.</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-serif text-accent">6</p>
                    <p className="text-xs uppercase tracking-widest opacity-50 mt-1">Max Guests</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-serif text-accent">2</p>
                    <p className="text-xs uppercase tracking-widest opacity-50 mt-1">Floors</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-3xl font-serif mb-12">Amenities & Features</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {villa2Amenities.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  className="p-6 bg-card border border-border hover:border-accent/50 transition-colors group"
                >
                  <item.icon size={24} className="text-accent mb-4 group-hover:scale-110 transition-transform" />
                  <h4 className="font-medium mb-1">{item.label}</h4>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="mt-24 text-center"
          >
            <Link href="/villa/1">
              <Button variant="outline" className="rounded-none border-foreground/20 px-12 py-6 hover:bg-foreground hover:text-background transition-all duration-500 uppercase tracking-widest text-xs">
                ← Explore Villa No. 1
              </Button>
            </Link>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
