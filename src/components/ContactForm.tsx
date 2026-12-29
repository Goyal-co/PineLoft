"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { isValidPhone, phoneDigits } from "@/lib/phone";

const labelClass = "block text-xs font-medium uppercase tracking-wider text-foreground/80";
const inputClass =
  "w-full border-b border-foreground/30 bg-transparent py-2.5 text-sm placeholder:text-muted-foreground/80 transition-colors focus:border-accent focus:outline-none";

export default function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone || !formData.message) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (!isValidPhone(formData.phone)) {
      toast.error("Please enter a valid phone number (10 to 15 digits)");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        body: JSON.stringify(formData),
      });
      const result = await res.json();

      if (result.success) {
        toast.success("Message sent successfully! We'll get back to you soon.");
        setFormData({ name: "", email: "", phone: "", message: "" });
      } else {
        toast.error(result.error || "Failed to send message");
      }
    } catch {
      toast.error("An error occurred. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-1">
          <label htmlFor="contact-name" className={labelClass}>Full Name</label>
          <input
            id="contact-name"
            required
            autoComplete="name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className={inputClass}
            placeholder="Your name"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="contact-email" className={labelClass}>Email Address</label>
          <input
            id="contact-email"
            type="email"
            required
            autoComplete="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className={inputClass}
            placeholder="your@email.com"
          />
        </div>
      </div>
      <div className="space-y-1">
        <label htmlFor="contact-phone" className={labelClass}>Phone</label>
        <input
          id="contact-phone"
          type="tel"
          inputMode="numeric"
          pattern="[0-9]{10,15}"
          title="Enter a 10 to 15 digit phone number"
          autoComplete="tel-national"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: phoneDigits(e.target.value) })}
          className={inputClass}
          placeholder="10-digit mobile number"
          required
        />
      </div>
      <div className="space-y-1">
        <label htmlFor="contact-message" className={labelClass}>Message</label>
        <textarea
          id="contact-message"
          rows={3}
          required
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          className={`${inputClass} resize-none`}
          placeholder="How can we help you?"
        />
      </div>
      <Button
        type="submit"
        disabled={isSubmitting}
        className="rounded-none bg-accent px-8 py-5 text-xs font-bold uppercase tracking-[0.15em] text-accent-foreground hover:bg-accent/90"
      >
        {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-3.5 w-3.5" />}
        Send Message
      </Button>
    </form>
  );
}
