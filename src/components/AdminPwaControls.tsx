"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff, Download, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const output = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) output[i] = raw.charCodeAt(i);
  return output;
}

export default function AdminPwaControls() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [notifyEnabled, setNotifyEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in navigator && (navigator as any).standalone === true);
    setInstalled(standalone);
    setIsIOS(/iphone|ipad|ipod/i.test(navigator.userAgent));

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((err) => {
        console.error("SW register failed", err);
      });
    }

    if (Notification.permission === "granted") setNotifyEnabled(true);

    const onBip = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBip);
    window.addEventListener("appinstalled", () => {
      setInstalled(true);
      setDeferredPrompt(null);
      toast.success("Admin app installed");
    });
    return () => window.removeEventListener("beforeinstallprompt", onBip);
  }, []);

  const installApp = async () => {
    if (!deferredPrompt) {
      if (isIOS) {
        toast.message("On iPhone: tap Share → Add to Home Screen");
      } else {
        toast.message("Use browser menu → Install app / Add to Home Screen");
      }
      return;
    }
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") setInstalled(true);
    setDeferredPrompt(null);
  };

  const enableNotifications = async () => {
    setBusy(true);
    try {
      if (!("Notification" in window) || !("serviceWorker" in navigator)) {
        throw new Error("Notifications not supported on this browser");
      }
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        throw new Error("Notification permission denied");
      }

      const reg = await navigator.serviceWorker.ready;
      const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!vapidKey) throw new Error("Push keys not configured on server");

      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidKey),
      });

      const res = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription: sub.toJSON() }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save subscription");

      setNotifyEnabled(true);
      toast.success("Notifications enabled for booking requests");
      reg.showNotification("Pine Loft Admin", {
        body: "You will be notified when guests request a booking.",
        icon: "/logo.png",
      });
    } catch (error: any) {
      toast.error(error.message || "Could not enable notifications");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {!installed && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={installApp}
        >
          {isIOS ? <Smartphone size={14} /> : <Download size={14} />}
          <span className="hidden sm:inline">Install app</span>
          <span className="sm:hidden">Install</span>
        </Button>
      )}
      <Button
        type="button"
        variant={notifyEnabled ? "secondary" : "outline"}
        size="sm"
        className="gap-2"
        disabled={busy || notifyEnabled}
        onClick={enableNotifications}
      >
        {notifyEnabled ? <Bell size={14} /> : <BellOff size={14} />}
        <span className="hidden sm:inline">
          {notifyEnabled ? "Notifications on" : "Enable alerts"}
        </span>
        <span className="sm:hidden">{notifyEnabled ? "Alerts on" : "Alerts"}</span>
      </Button>
    </div>
  );
}
