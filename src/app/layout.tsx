import type { Metadata } from "next";
import "./globals.css";
import VisualEditsMessenger from "../visual-edits/VisualEditsMessenger";
import ErrorReporter from "@/components/ErrorReporter";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import Script from "next/script";
import { connection } from "next/server";
import { getPublicSettings } from "@/lib/site-settings";
import { SiteSettingsProvider, type SiteSettings } from "@/lib/use-site-settings";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "The Pine Loft | Serenity Redefined",
  description: "The Pine Loft, Serenity Redefined. Two private 2 BHK villas in Devanahalli, Bengaluru.",
  icons: {
    icon: [{ url: "/images/logo-transparent.png", type: "image/png" }],
    apple: [{ url: "/images/logo-transparent.png", type: "image/png" }],
  },
};

async function loadSettings(): Promise<SiteSettings | null> {
  await connection();
  try {
    return await getPublicSettings();
  } catch (error) {
    console.error("Could not load site settings", error);
    return null;
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await loadSettings();
  return (
    <html lang="en" className="overflow-x-hidden">
      <body className="antialiased overflow-x-hidden">
          <ErrorReporter />
          <Script
            src="https://static.elfsight.com/platform/platform.js"
            strategy="afterInteractive"
          />
        <SiteSettingsProvider initial={settings}>
          {children}
          <FloatingWhatsApp />
        </SiteSettingsProvider>
        <Toaster theme="light" position="top-center" />
          <VisualEditsMessenger />
      </body>
    </html>
  );
}
