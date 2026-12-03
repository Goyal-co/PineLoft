"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Bed, Bath, Trees, Utensils, Tv, Wifi, Wind, Shirt, Coffee, UtensilsCrossed, Car, Mountain, Calendar, Users, Clock } from "lucide-react";
import { useState } from "react";

import BookingForm from "@/components/BookingForm";
import AddToCalendar from "@/components/AddToCalendar";

const villa1Images = [
  "/images/DSC01435-1-resized-1766657865657.jpg",
  "/images/DSC01222-1-resized-1766657869779.jpg",
  "/images/DSC01276-resized-1766657863100.jpg",
  "/images/DSC01387-resized-1766657863118.jpg",
  "/images/DSC01402-1-resized-1766657869594.jpg",
  "/images/DSC01420-2-resized-1766657860311.jpg",
];

const villa1Amenities = [
  { icon: Bed, label: "2 Bedrooms", desc: "Spacious queen beds with premium linens" },
  { icon: Bath, label: "2 Bathrooms", desc: "Rain showers with organic toiletries" },
  { icon: Trees, label: "Cedar Architecture", desc: "Warm wooden interiors throughout" },
  { icon: Utensils, label: "Full Kitchen", desc: "Complete cooking equipment & utensils" },
  { icon: Tv, label: "65\" Smart TV", desc: "Netflix, Prime Video pre-installed" },
  { icon: Wifi, label: "Fiber WiFi", desc: "High-speed internet throughout" },
  { icon: Wind, label: "Air Conditioning", desc: "Climate control in all rooms" },
  { icon: Shirt, label: "Washer/Dryer", desc: "Full laundry facilities" },
  { icon: Coffee, label: "Nespresso", desc: "Premium coffee machine" },
  { icon: UtensilsCrossed, label: "BBQ Grill", desc: "Outdoor cooking area" },
  { icon: Car, label: "Private Parking", desc: "Secure covered parking" },
  { icon: Mountain, label: "Garden Views", desc: "Panoramic green vistas" },
];

export default function Villa1Page() {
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
            <p className="text-xs uppercase tracking-[0.4em] text-accent mb-4">The Sanctuary</p>
            <h1 className="text-5xl md:text-7xl font-serif mb-6">Villa No. 1</h1>
            <p className="text-xl font-light opacity-60 max-w-2xl">
              A cedar-clad sanctuary where warm wooden interiors meet lush garden views. 
              Designed for those who seek tranquility wrapped in natural elegance.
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
                  src={villa1Images[selectedImage]}
                  alt="Villa 1 Main"
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </motion.div>
              
              <div className="grid grid-cols-6 gap-2">
                {villa1Images.map((img, i) => (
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
                    <Image src={img} alt={`Villa 1 - ${i + 1}`} fill className="object-cover" />
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <BookingForm
                villaId="a28724b5-42cd-437c-b3ef-92e63ef4b4ae"
                villaName="Villa No. 1"
                pricePerNight={12500}
              />
              <div className="pt-2">
                <p className="text-xs uppercase tracking-widest opacity-50 mb-3">Schedule a Consultation</p>
                <AddToCalendar villaNumber={1} />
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
                  Villa No. 1 embodies the essence of forest living with its distinctive cedar-wood architecture. 
                  Every beam and panel has been carefully selected to create an environment that breathes with 
                  the surrounding gardens.
                </p>
                <p className="text-lg font-light opacity-70 leading-relaxed">
                  The open-plan living area flows seamlessly into a fully equipped kitchen, while floor-to-ceiling 
                  windows frame the verdant landscape outside. Two spacious bedrooms offer private retreats, each 
                  with premium linens and thoughtful touches.
                </p>
              </div>
              <div className="space-y-6">
                <p className="text-lg font-light opacity-70 leading-relaxed">
                  Step outside to your private garden deck, perfect for morning coffee or evening BBQ gatherings. 
                  The villa accommodates up to 6 guests comfortably, making it ideal for families or small groups 
                  seeking a memorable getaway.
                </p>
                <div className="grid grid-cols-3 gap-4 pt-6 border-t border-border">
                  <div className="text-center">
                    <p className="text-3xl font-serif text-accent">1,800</p>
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
              {villa1Amenities.map((item, i) => (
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
            <Link href="/villa/2">
              <Button variant="outline" className="rounded-none border-foreground/20 px-12 py-6 hover:bg-foreground hover:text-background transition-all duration-500 uppercase tracking-widest text-xs">
                Explore Villa No. 2 →
              </Button>
            </Link>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
