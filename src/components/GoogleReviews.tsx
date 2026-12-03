"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Star, Quote } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Review {
  authorName: string;
  authorPhoto: string;
  rating: number;
  text: string;
  relativeTime: string;
  profileUrl: string;
}

interface GoogleReviewsProps {
  placeId: string;
}

export default function GoogleReviews({ placeId }: GoogleReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    async function loadReviews() {
      try {
        // Check if Google Maps script is loaded
        if (!window.google?.maps) {
          const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
          if (!apiKey) {
            setError("Google Maps API key not configured");
            setLoading(false);
            return;
          }

          // Load Google Maps script
          const script = document.createElement("script");
          script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&v=weekly&libraries=places`;
          script.async = true;
          script.onload = () => fetchReviews();
          script.onerror = () => {
            setError("Failed to load Google Maps");
            setLoading(false);
          };
          document.head.appendChild(script);
        } else {
          fetchReviews();
        }
      } catch {
        setError("Failed to initialize reviews");
        setLoading(false);
      }
    }

    async function fetchReviews() {
      try {
        const { Place } = (await google.maps.importLibrary(
          "places"
        )) as google.maps.PlacesLibrary;
        const place = new Place({ id: placeId });

        await place.fetchFields({
          fields: ["displayName", "rating", "reviews"],
        });

        if (place.reviews && place.reviews.length > 0) {
          const formattedReviews: Review[] = place.reviews.map((review) => ({
            authorName: review.authorAttribution?.displayName || "Guest",
            authorPhoto:
              review.authorAttribution?.photoURI ||
              "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
            rating: review.rating || 5,
            text: review.text || "",
            relativeTime: review.relativePublishTimeDescription || "",
            profileUrl: review.authorAttribution?.uri || "#",
          }));
          setReviews(formattedReviews);
        }
        setLoading(false);
      } catch {
        setError("Failed to fetch reviews");
        setLoading(false);
      }
    }

    loadReviews();
  }, [placeId]);

  const nextReview = () => {
    setActiveIndex((prev) => (prev + 1) % reviews.length);
  };

  const prevReview = () => {
    setActiveIndex((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  // Show fallback testimonials if API fails or no key
  if (error || (!loading && reviews.length === 0)) {
    return null; // Let parent component show fallback
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-pulse text-accent">Loading reviews...</div>
      </div>
    );
  }

  const currentReview = reviews[activeIndex];

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row items-center justify-between mb-12">
        <div className="flex items-center gap-4">
          <h2 className="text-3xl font-serif">Google Reviews</h2>
          <div className="flex items-center gap-1 bg-accent/10 px-3 py-1.5 rounded">
            <Star size={16} className="fill-accent text-accent" />
            <span className="text-sm font-medium text-accent">
              Live from Google
            </span>
          </div>
        </div>
        <div className="flex gap-4 mt-4 md:mt-0">
          <button
            onClick={prevReview}
            className="w-14 h-14 border border-border flex items-center justify-center hover:bg-accent hover:border-accent hover:text-accent-foreground transition-all"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button
            onClick={nextReview}
            className="w-14 h-14 border border-border flex items-center justify-center hover:bg-accent hover:border-accent hover:text-accent-foreground transition-all"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeIndex}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.5 }}
          className="bg-card border border-border p-16 relative overflow-hidden shadow-2xl"
        >
          <Quote
            className="absolute top-12 right-12 text-accent/5"
            size={180}
          />
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-16">
            <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
              <div className="relative w-24 h-24 rounded-full overflow-hidden mb-6 border-4 border-accent shadow-xl">
                <Image
                  src={currentReview.authorPhoto}
                  alt={currentReview.authorName}
                  fill
                  className="object-cover"
                />
              </div>
              <a
                href={currentReview.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent transition-colors"
              >
                <h4 className="text-2xl font-serif">
                  {currentReview.authorName}
                </h4>
              </a>
              <p className="text-sm opacity-50 uppercase tracking-widest mt-1">
                {currentReview.relativeTime}
              </p>
              <div className="flex gap-1 mt-4">
                {[...Array(currentReview.rating)].map((_, i) => (
                  <Star key={i} size={16} className="fill-accent text-accent" />
                ))}
              </div>
            </div>
            <div className="lg:col-span-2 flex flex-col justify-center">
              <p className="text-xl font-light leading-relaxed opacity-70">
                &ldquo;{currentReview.text}&rdquo;
              </p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-center gap-2">
        {reviews.map((_, i) => (
          <button
            key={i}
            onClick={() => setActiveIndex(i)}
            className={`w-2 h-2 rounded-full transition-all ${
              i === activeIndex ? "bg-accent w-8" : "bg-border hover:bg-accent/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
