"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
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

function normalize(json: Partial<SiteSettings> | null | undefined): SiteSettings {
  return {
    whatsapp: json?.whatsapp || defaults.whatsapp,
    whatsappMessage: json?.whatsappMessage || defaults.whatsappMessage,
    pricing: { ...defaults.pricing, ...(json?.pricing || {}) },
  };
}

const SettingsContext = createContext<SiteSettings>(defaults);

/** Seeded by the server layout so the first paint already shows the real prices. */
export function SiteSettingsProvider({ initial, children }: { initial: SiteSettings | null; children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(() => normalize(initial));

  useEffect(() => {
    let active = true;
    let last = initial ? Date.now() : 0;
    const refresh = () => {
      if (Date.now() - last < 30_000) return;
      last = Date.now();
      fetch("/api/site-settings", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error("settings"))))
        .then((json) => {
          if (!active) return;
          const next = normalize(json);
          setSettings((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
        })
        .catch(() => {
          /* keep the last known settings */
        });
    };
    if (!initial) refresh();
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [initial]);

  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
}

/** WhatsApp + villa pricing from Admin → Settings. */
export function useSiteSettings(): SiteSettings {
  return useContext(SettingsContext);
}
