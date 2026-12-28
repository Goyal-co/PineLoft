import type { Metadata } from "next";
import "./globals.css";
import VisualEditsMessenger from "../visual-edits/VisualEditsMessenger";
import ErrorReporter from "@/components/ErrorReporter";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import Script from "next/script";

export const metadata: Metadata = {
  title: "The Pine Loft",
  description: "Serenity redefined. Luxury villas in Devanahalli, Bengaluru.",
  icons: {
    icon: [{ url: "/images/logo-transparent.png", type: "image/png" }],
    apple: [{ url: "/images/logo-transparent.png", type: "image/png" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="overflow-x-hidden">
      <body className="antialiased overflow-x-hidden">
          <ErrorReporter />
          <Script
            src="https://static.elfsight.com/platform/platform.js"
            strategy="afterInteractive"
          />
        {children}
          <FloatingWhatsApp />
          <VisualEditsMessenger />
      </body>
    </html>
  );
}
