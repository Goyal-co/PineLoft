"use client";

import { useState, useEffect, useRef } from "react";
import { 
  CalendarCheck, 
  CalendarDays, 
  Plus, 
  Settings, 
  MessageSquare, 
  User, 
  Phone, 
  Mail, 
  Clock, 
  Tag,
  Search,
  RefreshCcw,
  CheckCircle2,
  XCircle,
  Link2,
  Download,
  Upload,
  LogOut
} from "lucide-react";
import { format, formatDistanceToNowStrict, isAfter } from "date-fns";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import AdminPwaControls from "@/components/AdminPwaControls";
import AdminCalendar from "@/components/AdminCalendar";
import AdminManualBooking from "@/components/AdminManualBooking";
import AdminSettings from "@/components/AdminSettings";
import ExternalBookingDetails from "@/components/ExternalBookingDetails";

function statusBadgeClass(status: string) {
  if (status === "confirmed" || status === "paid") return "bg-green-50 text-green-600";
  if (status === "pending" || status === "reserved") return "bg-amber-50 text-amber-700";
  if (status === "cancelled") return "bg-neutral-100 text-neutral-500";
  if (status === "external") return "bg-blue-50 text-blue-600";
  return "bg-orange-50 text-orange-600";
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<"bookings" | "calendar" | "contacts" | "sync" | "settings">("bookings");
  const [bookings, setBookings] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [villas, setVillas] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSavingFeeds, setIsSavingFeeds] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [manualBooking, setManualBooking] = useState<{ villaId?: string; checkIn?: string } | null>(null);
  const [feedUrls, setFeedUrls] = useState({
    airbnb1: "",
    airbnb2: "",
    mmt1: "",
    mmt2: "",
  });
  const feedsDirty = useRef(false);
  const [feedMeta, setFeedMeta] = useState<any[]>([]);
  const [lastSyncMessage, setLastSyncMessage] = useState("");
  const [auth, setAuth] = useState<"checking" | "in" | "out">("checking");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);

  const VILLA_1 = "a28724b5-42cd-437c-b3ef-92e63ef4b4ae";
  const VILLA_2 = "2e959d55-8da9-46f1-8efa-e26d4a41b39f";

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [adminRes, feedsRes] = await Promise.all([
        fetch("/api/admin/data"),
        fetch("/api/bookings/calendar-feeds"),
      ]);
      const json = await adminRes.json();
      if (!adminRes.ok) throw new Error(json.error || "Failed to load admin data");
      setVillas(json.villas || []);
      setBookings(json.bookings || []);
      setContacts(json.contacts || []);

      const feedsJson = await feedsRes.json();
      if (feedsRes.ok) {
        const feeds = feedsJson.feeds || [];
        setFeedMeta(feeds);
        const findUrl = (villaId: string, source: string) =>
          feeds.find((f: any) => f.villa_id === villaId && f.source === source)?.ical_url || "";
        // Never overwrite links the admin has typed but not saved yet.
        if (!feedsDirty.current) {
          setFeedUrls({
            airbnb1: findUrl(VILLA_1, "airbnb"),
            airbnb2: findUrl(VILLA_2, "airbnb"),
            mmt1: findUrl(VILLA_1, "makemytrip"),
            mmt2: findUrl(VILLA_2, "makemytrip"),
          });
        }
      }
    } catch (error) {
      console.error("Error fetching admin data:", error);
      toast.error("Failed to load admin data");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetch("/api/admin/session")
      .then((res) => setAuth(res.ok ? "in" : "out"))
      .catch(() => setAuth("out"));
  }, []);

  useEffect(() => {
    if (auth !== "in") return;
    fetchData();
    const id = setInterval(() => {
      fetch("/api/bookings/auto-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ force: false }),
      }).catch(() => {});
    }, 2 * 60 * 1000);
    return () => clearInterval(id);
  }, [auth]);

  const signIn = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSigningIn(true);
    setLoginError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Sign in failed");
      setAuth("in");
    } catch (error: any) {
      setLoginError(error.message || "Sign in failed");
    } finally {
      setIsSigningIn(false);
    }
  };

  const signOut = async () => {
    await fetch("/api/admin/session", { method: "DELETE" });
    setAuth("out");
    setBookings([]);
    setContacts([]);
  };

  const getVillaName = (id: string) => {
    return villas.find(v => v.id === id)?.name || "Unknown Villa";
  };

  const updateBookingStatus = async (id: string, action: "confirm" | "cancel") => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/bookings/${id}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Update failed");
      toast.success(action === "confirm" ? "Booking confirmed" : "Request cancelled, dates released");
      await fetchData();
    } catch (error: any) {
      toast.error(error.message || "Failed to update booking");
    } finally {
      setUpdatingId(null);
    }
  };

  const cancelWithConfirm = (booking: { id: string; guest_name: string; payment_status: string; check_in: string; check_out: string }) => {
    const wasConfirmed = booking.payment_status === "confirmed" || booking.payment_status === "paid";
    const message = wasConfirmed
      ? `Cancel the confirmed booking for ${booking.guest_name} (${String(booking.check_in).slice(0, 10)} to ${String(booking.check_out).slice(0, 10)})?\n\nThe dates will be released and the guest will get a cancellation email.`
      : `Cancel the request from ${booking.guest_name}? The dates will be released.`;
    if (window.confirm(message)) updateBookingStatus(booking.id, "cancel");
  };

  const filteredBookings = bookings.filter(b => 
    b.guest_name.toLowerCase().includes(search.toLowerCase()) ||
    b.guest_email.toLowerCase().includes(search.toLowerCase()) ||
    b.guest_phone.toLowerCase().includes(search.toLowerCase()) ||
    String(b.external_details || "").toLowerCase().includes(search.toLowerCase())
  );

  const filteredContacts = contacts.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase()) ||
    c.message.toLowerCase().includes(search.toLowerCase())
  );

  const saveFeeds = async (): Promise<boolean> => {
    setIsSavingFeeds(true);
    try {
      const res = await fetch("/api/bookings/calendar-feeds", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          feeds: [
            { villa_id: VILLA_1, source: "airbnb", ical_url: feedUrls.airbnb1 },
            { villa_id: VILLA_2, source: "airbnb", ical_url: feedUrls.airbnb2 },
            { villa_id: VILLA_1, source: "makemytrip", ical_url: feedUrls.mmt1 },
            { villa_id: VILLA_2, source: "makemytrip", ical_url: feedUrls.mmt2 },
          ],
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save feeds");
      feedsDirty.current = false;
      setFeedMeta(json.feeds || []);
      toast.success("Calendar links saved. Auto-sync is enabled");
      return true;
    } catch (error: any) {
      toast.error(error.message || "Failed to save calendar links");
      return false;
    } finally {
      setIsSavingFeeds(false);
    }
  };

  const runAutoSync = async () => {
    setIsSyncing(true);
    try {
      // Save any pasted links first so the sync uses them.
      if (feedsDirty.current && !(await saveFeeds())) return;
      const res = await fetch("/api/bookings/auto-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ force: true }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Sync failed");
      const imported = (result.results || []).reduce(
        (sum: number, r: any) => sum + (r.imported || 0),
        0
      );
      setLastSyncMessage(`Synced at ${new Date().toLocaleTimeString()} · ${imported} new blocks`);
      toast.success(result.message || "Calendars synced");
      await fetchData();
    } catch (error: any) {
      toast.error(error.message || "Failed to sync calendars");
    } finally {
      setIsSyncing(false);
    }
  };

  const getExportUrl = (name: string) => {
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
    return `${baseUrl}/calendar/${name}.ics`;
  };

  const feedStatus = (villaId: string, source: string) =>
    feedMeta.find((f) => f.villa_id === villaId && f.source === source);

  const navItems = [
    { id: "bookings" as const, label: "Bookings", icon: CalendarCheck },
    { id: "calendar" as const, label: "Calendar", icon: CalendarDays },
    { id: "contacts" as const, label: "Leads", icon: MessageSquare },
    { id: "sync" as const, label: "Sync", icon: Link2 },
    { id: "settings" as const, label: "Settings", icon: Settings },
  ];

  if (auth !== "in") {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-6">
        <form onSubmit={signIn} className="w-full max-w-sm bg-white border border-neutral-200 p-8">
          <p className="text-xs tracking-[0.3em] uppercase text-neutral-400 mb-3">The Pine Loft</p>
          <h1 className="text-2xl font-semibold mb-6">Admin sign in</h1>
          {auth === "checking" ? (
            <p className="text-sm text-neutral-500">Checking session…</p>
          ) : (
            <div className="space-y-4">
              <input
                type="email"
                required
                autoComplete="username"
                placeholder="Email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full border border-neutral-200 px-3 py-3 text-sm outline-none focus:border-neutral-900"
              />
              <input
                type="password"
                required
                autoComplete="current-password"
                placeholder="Password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full border border-neutral-200 px-3 py-3 text-sm outline-none focus:border-neutral-900"
              />
              {loginError ? <p className="text-sm text-red-600">{loginError}</p> : null}
              <Button type="submit" disabled={isSigningIn} className="w-full">
                {isSigningIn ? "Signing in…" : "Sign in"}
              </Button>
            </div>
          )}
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col md:flex-row pb-20 md:pb-0">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-72 bg-white border-r border-neutral-200 flex-col">
        <div className="p-8">
          <div className="flex items-center justify-between mb-12">
            <div className="text-xl font-bold tracking-widest uppercase">Loft Admin</div>
            <button type="button" onClick={signOut} className="text-neutral-400 hover:text-neutral-900" aria-label="Sign out">
              <LogOut size={18} />
            </button>
          </div>
          <nav className="space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-4 px-4 py-3 text-sm font-medium transition-all ${
                  activeTab === item.id
                    ? "bg-accent text-accent-foreground rounded-lg"
                    : "text-neutral-500 hover:bg-neutral-100 rounded-lg"
                }`}
              >
                <item.icon size={18} />
                {item.id === "contacts" ? "Contact Leads" : item.id === "sync" ? "Calendar Sync" : item.id === "calendar" ? "Calendar" : item.id === "settings" ? "Prices & WhatsApp" : "Bookings"}
              </button>
            ))}
          </nav>
        </div>
        
        <div className="mt-auto p-8 border-t border-neutral-100 space-y-4">
          <AdminPwaControls />
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent font-bold">
              PL
            </div>
            <div>
              <p className="text-sm font-bold">The Pine Loft</p>
              <p className="text-[10px] text-neutral-400 uppercase tracking-widest">Management</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-20 bg-white border-b border-neutral-200 px-4 sm:px-6 md:px-10 py-4 space-y-3">
          <div className="flex items-center justify-between gap-3 md:hidden">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-neutral-400">The Pine Loft</p>
              <h1 className="text-lg font-bold">Admin</h1>
            </div>
            <div className="flex items-center gap-2">
              <AdminPwaControls />
              <button type="button" onClick={signOut} className="text-neutral-400 hover:text-neutral-900" aria-label="Sign out">
                <LogOut size={18} />
              </button>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-3 flex-1 min-w-0 rounded-lg bg-neutral-50 px-3 py-2 border border-neutral-100">
              <Search className="text-neutral-300 shrink-0" size={18} />
              <input 
                placeholder={`Search ${activeTab}...`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent text-sm focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2 sm:gap-4 shrink-0">
              <div className="hidden md:block">
                <AdminPwaControls />
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={fetchData}
                disabled={isLoading}
                className="gap-2"
              >
                <RefreshCcw size={14} className={isLoading ? "animate-spin" : ""} />
                <span className="hidden sm:inline">Refresh</span>
              </Button>
              <div className="hidden lg:block text-xs font-medium text-neutral-400 uppercase tracking-widest">
                {new Date().toLocaleDateString('en-IN', { month: 'long', day: 'numeric', year: 'numeric' })}
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-10">
          <div className="mb-6 md:mb-10 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-serif capitalize">{activeTab}</h1>
              <p className="text-sm text-neutral-400 mt-1">Manage bookings, holds, and guest leads. Install the app on your phone for push alerts.</p>
            </div>
            {(activeTab === "bookings" || activeTab === "calendar") && (
              <Button onClick={() => setManualBooking({})} className="gap-2">
                <Plus size={16} />
                Add booking
              </Button>
            )}
          </div>
          {manualBooking && (
            <AdminManualBooking
              villas={villas}
              initialVillaId={manualBooking.villaId}
              initialCheckIn={manualBooking.checkIn}
              onClose={() => setManualBooking(null)}
              onCreated={fetchData}
            />
          )}

          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-64 opacity-20">
              <RefreshCcw size={48} className="animate-spin mb-4" />
              <p className="text-sm uppercase tracking-widest font-bold">Loading Data...</p>
            </div>
          ) : (
            <>
              {activeTab === "calendar" ? (
                <AdminCalendar
                  bookings={bookings}
                  villas={villas}
                  updatingId={updatingId}
                  onCancel={cancelWithConfirm}
                  onAdd={(villaId, checkIn) => setManualBooking({ villaId, checkIn })}
                />
              ) : activeTab === "bookings" ? (
                <div className="grid gap-6">
                  {filteredBookings.length === 0 ? (
                    <div className="bg-white border border-dashed border-neutral-300 rounded-xl p-10 md:p-20 text-center">
                      <CalendarCheck size={48} className="mx-auto text-neutral-200 mb-4" />
                      <p className="text-neutral-400 font-medium">No bookings found.</p>
                    </div>
                  ) : (
                    filteredBookings.map((booking) => (
                      <div key={booking.id} className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex flex-col md:flex-row">
                          <div className="p-4 sm:p-6 md:p-8 flex-1">
                            <div className="flex items-center justify-between gap-3 mb-6">
                              <div className="flex items-center gap-3 flex-wrap">
                                <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${statusBadgeClass(booking.payment_status)}`}>
                                  {booking.payment_status}
                                </div>
                                <span className="text-[10px] text-neutral-400 font-medium">ID: {booking.id.slice(0, 8)}</span>
                              </div>
                              {booking.payment_status !== "external" && (
                                <p className="text-lg font-serif text-accent shrink-0">₹{Number(booking.total_price).toLocaleString()}</p>
                              )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                              <div className="space-y-4">
                                <p className="text-[10px] uppercase tracking-widest text-neutral-400 font-bold">Guest Info</p>
                                <div className="space-y-2">
                                  {booking.payment_status === "external" ? (
                                    <ExternalBookingDetails guestName={booking.guest_name} details={booking.external_details} />
                                  ) : (
                                    <>
                                      <div className="flex items-center gap-2 text-sm">
                                        <User size={14} className="text-neutral-400" />
                                        {booking.guest_name}
                                      </div>
                                      <div className="flex items-center gap-2 text-sm text-neutral-500">
                                        <Mail size={14} className="text-neutral-400" />
                                        {booking.guest_email || "No email"}
                                      </div>
                                      <div className="flex items-center gap-2 text-sm text-neutral-500">
                                        <Phone size={14} className="text-neutral-400" />
                                        {booking.guest_phone}
                                      </div>
                                    </>
                                  )}
                                </div>
                              </div>

                              <div className="space-y-4">
                                <p className="text-[10px] uppercase tracking-widest text-neutral-400 font-bold">Stay Details</p>
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2 text-sm">
                                    <Tag size={14} className="text-neutral-400" />
                                    {getVillaName(booking.villa_id)}
                                    {booking.guests ? ` · ${booking.guests} guest${booking.guests > 1 ? "s" : ""}` : ""}
                                  </div>
                                  <div className="flex items-center gap-2 text-sm">
                                    <CalendarCheck size={14} className="text-neutral-400" />
                                    {format(new Date(booking.check_in), 'dd MMM')} to {format(new Date(booking.check_out), 'dd MMM yyyy')}
                                  </div>
                                  {(booking.payment_status === 'pending' || booking.payment_status === 'reserved') && booking.hold_expires_at && (
                                    <div className="flex items-center gap-2 text-sm text-amber-700">
                                      <Clock size={14} />
                                      {isAfter(new Date(booking.hold_expires_at), new Date())
                                        ? `Hold expires in ${formatDistanceToNowStrict(new Date(booking.hold_expires_at))}`
                                        : 'Hold expired'}
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="space-y-4">
                                <p className="text-[10px] uppercase tracking-widest text-neutral-400 font-bold">Actions</p>
                                {(booking.payment_status === 'pending' || booking.payment_status === 'reserved') ? (
                                  <div className="flex flex-col gap-2">
                                    <Button
                                      size="sm"
                                      className="bg-accent text-accent-foreground hover:bg-accent/90"
                                      disabled={updatingId === booking.id}
                                      onClick={() => updateBookingStatus(booking.id, 'confirm')}
                                    >
                                      <CheckCircle2 size={14} className="mr-2" />
                                      Confirm payment
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      disabled={updatingId === booking.id}
                                      onClick={() => updateBookingStatus(booking.id, 'cancel')}
                                    >
                                      <XCircle size={14} className="mr-2" />
                                      Cancel request
                                    </Button>
                                  </div>
                                ) : (booking.payment_status === 'confirmed' || booking.payment_status === 'paid') ? (
                                  <div className="flex flex-col gap-2">
                                    <p className="text-xs text-neutral-400">Dates permanently blocked</p>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      disabled={updatingId === booking.id}
                                      onClick={() => cancelWithConfirm(booking)}
                                      className="text-red-600 border-red-200 hover:bg-red-50"
                                    >
                                      <XCircle size={14} className="mr-2" />
                                      Cancel booking
                                    </Button>
                                  </div>
                                ) : (
                                  <p className="text-xs text-neutral-400">
                                    {booking.payment_status === 'cancelled'
                                        ? 'Dates released'
                                        : 'External calendar block'}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              ) : activeTab === "contacts" ? (
                <div className="grid gap-6">
                  {filteredContacts.length === 0 ? (
                    <div className="bg-white border border-dashed border-neutral-300 rounded-xl p-10 md:p-20 text-center">
                      <MessageSquare size={48} className="mx-auto text-neutral-200 mb-4" />
                      <p className="text-neutral-400 font-medium">No contact leads yet.</p>
                    </div>
                  ) : (
                    filteredContacts.map((contact) => (
                      <div key={contact.id} className="bg-white border border-neutral-200 rounded-xl p-4 sm:p-6 md:p-8 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex flex-col md:flex-row gap-6 md:gap-8">
                          <div className="w-full md:w-64 space-y-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-500 font-bold">
                                {contact.name.charAt(0)}
                              </div>
                              <div>
                                <p className="text-sm font-bold">{contact.name}</p>
                                <p className="text-[10px] text-neutral-400 uppercase tracking-widest">
                                  {format(new Date(contact.created_at), 'dd MMM yyyy')}
                                </p>
                              </div>
                            </div>
                            
                            <div className="space-y-2 pt-4 border-t border-neutral-50">
                              <div className="flex items-center gap-2 text-xs text-neutral-500">
                                <Mail size={12} /> {contact.email}
                              </div>
                              {contact.phone && (
                                <div className="flex items-center gap-2 text-xs text-neutral-500">
                                  <Phone size={12} /> {contact.phone}
                                </div>
                              )}
                            </div>
                            
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="w-full text-[10px] uppercase tracking-widest font-bold py-5"
                              onClick={() => {
                                window.parent.postMessage({ 
                                  type: "OPEN_EXTERNAL_URL", 
                                  data: { url: `mailto:${contact.email}?subject=Regarding your inquiry at The Pine Loft` } 
                                }, "*");
                              }}
                            >
                              Reply via Email
                            </Button>
                          </div>
                          
                          <div className="flex-1 bg-neutral-50 p-6 rounded-lg">
                            <p className="text-[10px] uppercase tracking-widest text-neutral-400 font-bold mb-4">Message</p>
                            <p className="text-sm leading-relaxed text-neutral-700 whitespace-pre-wrap">
                              {contact.message}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                  </div>
              ) : null}
              </>
            )}
            
            {activeTab === "settings" && <AdminSettings villas={villas} />}

            {activeTab === "sync" && (
              <div className="space-y-6 md:space-y-8">
                <div className="bg-white border border-neutral-200 rounded-xl p-4 sm:p-6 md:p-8 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                      <Upload size={24} className="text-accent" />
                      <div>
                        <h3 className="text-xl font-serif">Platform iCal links</h3>
                        <p className="text-sm text-neutral-400">
                          Save your Airbnb and MakeMyTrip calendar links. We pull them automatically about every 10 minutes.
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="outline" onClick={saveFeeds} disabled={isSavingFeeds}>
                        {isSavingFeeds ? "Saving..." : "Save links"}
                      </Button>
                      <Button
                        className="bg-accent text-accent-foreground hover:bg-accent/90"
                        onClick={runAutoSync}
                        disabled={isSyncing}
                      >
                        <RefreshCcw size={14} className={`mr-2 ${isSyncing ? "animate-spin" : ""}`} />
                        {isSyncing ? "Syncing..." : "Sync now"}
                      </Button>
                    </div>
                  </div>

                  {lastSyncMessage && (
                    <p className="text-xs text-accent mb-4">{lastSyncMessage}</p>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {[
                      { key: "airbnb1" as const, label: "Airbnb · Villa 1", villa: VILLA_1, source: "airbnb", placeholder: "https://www.airbnb.com/calendar/ical/..." },
                      { key: "airbnb2" as const, label: "Airbnb · Villa 2", villa: VILLA_2, source: "airbnb", placeholder: "https://www.airbnb.com/calendar/ical/..." },
                      { key: "mmt1" as const, label: "MakeMyTrip · Villa 1", villa: VILLA_1, source: "makemytrip", placeholder: "https://...goibibo.com/.../downloadCalendar/..." },
                      { key: "mmt2" as const, label: "MakeMyTrip · Villa 2", villa: VILLA_2, source: "makemytrip", placeholder: "https://...goibibo.com/.../downloadCalendar/..." },
                    ].map((field) => {
                      const meta = feedStatus(field.villa, field.source);
                      return (
                        <div key={field.key} className="bg-neutral-50 border border-neutral-200 rounded-lg p-4 space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-neutral-400 block">
                            {field.label}
                          </label>
                          <input
                            type="url"
                            value={feedUrls[field.key]}
                            onChange={(e) => {
                              feedsDirty.current = true;
                              setFeedUrls((prev) => ({ ...prev, [field.key]: e.target.value }));
                            }}
                            placeholder={field.placeholder}
                            className="w-full bg-white border border-neutral-200 px-3 py-2 text-sm rounded font-mono"
                          />
                          <p className="text-[11px] text-neutral-400">
                            {meta?.last_synced_at
                              ? `Last sync: ${new Date(meta.last_synced_at).toLocaleString()} · ${meta.last_sync_status || ""}`
                              : "Not synced yet"}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-900 space-y-2">
                    <p>
                      <strong>Airbnb:</strong> Listing → Pricing &amp; availability → Calendar sync → Export calendar.
                    </p>
                    <p>
                      <strong>MakeMyTrip:</strong> Paste the export (downloadCalendar) link MMT gives for each room. If the status below says &ldquo;No such room calendar exists&rdquo;, MMT no longer recognises that link, so copy a fresh one from the MMT extranet. To block MMT from our side, paste our link from &ldquo;Your export URLs&rdquo; below into MMT&apos;s import-calendar field.
                    </p>
                    <p>
                      Auto-sync also runs when guests open villa calendars / check availability (throttled to ~10 minutes).
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-neutral-200 rounded-xl p-4 sm:p-6 md:p-8 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <Download size={24} className="text-accent" />
                    <div>
                      <h3 className="text-xl font-serif">Your export URLs</h3>
                      <p className="text-sm text-neutral-400">
                        Paste these into Airbnb / MakeMyTrip <strong>Import calendar</strong> so your website bookings block those platforms.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {[
                      { label: "MakeMyTrip · Villa 1: paste in MMT Import calendar", id: "mmt-villa-1" },
                      { label: "MakeMyTrip · Villa 2: paste in MMT Import calendar", id: "mmt-villa-2" },
                      { label: "Airbnb · Villa 1: paste in Airbnb Import calendar", id: "airbnb-villa-1" },
                      { label: "Airbnb · Villa 2: paste in Airbnb Import calendar", id: "airbnb-villa-2" },
                    ].map((item) => (
                      <div key={item.id} className="bg-neutral-50 p-4 rounded-lg">
                        <p className="text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">{item.label}</p>
                        <div className="flex gap-2">
                          <input
                            readOnly
                            value={getExportUrl(item.id)}
                            className="flex-1 bg-white border border-neutral-200 px-3 py-2 text-sm font-mono rounded min-w-0"
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              navigator.clipboard.writeText(getExportUrl(item.id));
                              toast.success("URL copied");
                            }}
                          >
                            Copy
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg space-y-2">
                    <p className="text-sm text-amber-800">
                      <strong>Request → hold:</strong> pending bookings appear in this export feed immediately (as a temporary hold).
                      <strong> Confirm:</strong> becomes a permanent reserved event.
                      <strong> Cancel:</strong> removed from the feed immediately.
                    </p>
                    <p className="text-sm text-amber-800">
                      Airbnb / MakeMyTrip only update after they re-pull this URL (often every few hours). Paste these export links into each platform&apos;s Import calendar once.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-neutral-200 bg-white/95 backdrop-blur safe-area-pb">
        <div className="grid" style={{ gridTemplateColumns: `repeat(${navItems.length}, minmax(0, 1fr))` }}>
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-1 py-3 text-[10px] uppercase tracking-widest font-bold ${
                activeTab === item.id ? "text-accent" : "text-neutral-400"
              }`}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </div>
      </nav>
      </div>
    );
  }
