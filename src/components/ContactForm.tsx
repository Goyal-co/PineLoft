"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";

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
    } catch (error) {
      toast.error("An error occurred. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-[10px] uppercase tracking-[0.3em] font-bold opacity-40">Full Name</label>
          <input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full bg-transparent border-b border-foreground/10 py-3 text-sm focus:outline-none focus:border-accent transition-colors"
            placeholder="Your name"
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] uppercase tracking-[0.3em] font-bold opacity-40">Email Address</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full bg-transparent border-b border-foreground/10 py-3 text-sm focus:outline-none focus:border-accent transition-colors"
            placeholder="your@email.com"
          />
        </div>
      </div>
      <div className="space-y-2">
          <label className="text-[10px] uppercase tracking-[0.3em] font-bold opacity-40">Phone</label>
          <input
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="w-full bg-transparent border-b border-foreground/10 py-3 text-sm focus:outline-none focus:border-accent transition-colors"
            placeholder="+91 00000 00000"
            required
          />
        </div>
      <div className="space-y-2">
        <label className="text-[10px] uppercase tracking-[0.3em] font-bold opacity-40">Message</label>
        <textarea
          rows={4}
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          className="w-full bg-transparent border-b border-foreground/10 py-3 text-sm focus:outline-none focus:border-accent transition-colors resize-none"
          placeholder="How can we help you?"
        />
      </div>
      <Button 
        type="submit"
        disabled={isSubmitting}
        className="rounded-none bg-accent text-accent-foreground px-10 py-6 uppercase tracking-[0.2em] text-[10px] font-bold hover:bg-accent/90 transition-all group"
      >
        {isSubmitting ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Send className="mr-2 h-3 w-3 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
        )}
        Send Message
      </Button>
    </form>
  );
}
