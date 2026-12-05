"use client";

import { useEffect, useState } from "react";
import { DEFAULT_PRICING, type VillaPricing } from "@/lib/pricing-calc";
import { DEFAULT_WHATSAPP, DEFAULT_WHATSAPP_MESSAGE } from "@/lib/phone";

export type SiteSettings = {
  whatsapp: string;
  whatsappMessage: string;
  pricing: Record<string, VillaPricing>;
};

const defaults: SiteSettings = {
  whatsapp: DEFAULT_WHATSAPP,
  whatsappMessage: DEFAULT_WHATSAPP_MESSAGE,
  pricing: DEFAULT_PRICING,
};

let cached: SiteSettings | null = null;
let cachedAt = 0;
let inflight: Promise<SiteSettings> | null = null;
const FRESH_MS = 30_000;

function fetchSettings(): Promise<SiteSettings> {
  return fetch("/api/site-settings", { cache: "no-store" })
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error("settings"))))
    .then((json) => {
      cached = {
        whatsapp: json.whatsapp || defaults.whatsapp,
        whatsappMessage: json.whatsappMessage || defaults.whatsappMessage,
        pricing: { ...defaults.pricing, ...(json.pricing || {}) },
      };
      cachedAt = Date.now();
      return cached!;
    });
}

function load(force = false): Promise<SiteSettings> {
  if (!force && cached && Date.now() - cachedAt < FRESH_MS) {
    return Promise.resolve(cached);
  }
  if (!force && inflight) return inflight;

  inflight = fetchSettings()
    .catch(() => {
      // Keep last good cache if we have one; otherwise fall back to defaults.
      return cached || defaults;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

/** WhatsApp + villa pricing from Admin → Settings. Refreshes when the tab is focused. */
export function useSiteSettings(): SiteSettings {
  const [settings, setSettings] = useState<SiteSettings>(cached || defaults);
  useEffect(() => {
    let active = true;
    const apply = (s: SiteSettings) => {
      if (active) setSettings(s);
    };
    load().then(apply);

    const onFocus = () => load(true).then(apply);
    const onVisible = () => {
      if (document.visibilityState === "visible") onFocus();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false;
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);
  return settings;
}
