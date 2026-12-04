"use client";

import { useEffect, useState } from "react";
import { DEFAULT_PRICING, type VillaPricing } from "@/lib/pricing-calc";
import { DEFAULT_WHATSAPP } from "@/lib/phone";

export type SiteSettings = {
  whatsapp: string;
  pricing: Record<string, VillaPricing>;
};

const defaults: SiteSettings = { whatsapp: DEFAULT_WHATSAPP, pricing: DEFAULT_PRICING };

let cached: SiteSettings | null = null;
let inflight: Promise<SiteSettings> | null = null;

function load(): Promise<SiteSettings> {
  if (!inflight) {
    inflight = fetch("/api/site-settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("settings")))) 
      .then((json) => {
        cached = {
          whatsapp: json.whatsapp || defaults.whatsapp,
          pricing: { ...defaults.pricing, ...(json.pricing || {}) },
        };
        return cached;
      })
      .catch(() => {
        inflight = null; // allow a retry on the next mount
        return defaults;
      });
  }
  return inflight;
}

/** WhatsApp number and villa pricing set by the admin. Shows sensible defaults until loaded. */
export function useSiteSettings(): SiteSettings {
  const [settings, setSettings] = useState<SiteSettings>(cached || defaults);
  useEffect(() => {
    let active = true;
    load().then((s) => active && setSettings(s));
    return () => {
      active = false;
    };
  }, []);
  return settings;
}
