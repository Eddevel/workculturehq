"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2, Ticket, User, Mail, Phone } from "lucide-react";
import { toast } from "sonner";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

const EVENTS = [
  {
    id: "demo-1",
    title: "After Hours: Leadership Roundtable",
    description: "Intimate evening with founders and people leaders.",
    price: 15000,
    date: "2026-12-12T18:00:00",
    venue: "Lekki Phase 1, Lagos",
    capacity: 80,
    sold: 42,
  },
  {
    id: "demo-2",
    title: "WorkCulture Summit 2026",
    description: "Full-day summit with keynotes and workshops.",
    price: 35000,
    date: "2027-02-20T09:00:00",
    venue: "Victoria Island, Lagos",
    capacity: 300,
    sold: 118,
  },
];

type Step = "select" | "details" | "pay";

function BookContent() {
  const searchParams = useSearchParams();
  const preselected = searchParams.get("event");

  const [step, setStep] = useState<Step>("select");
  const [selectedEventId, setSelectedEventId] = useState<string | null>(preselected);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [loading, setLoading] = useState(false);

  const selectedEvent = EVENTS.find((e) => e.id === selectedEventId);

  useEffect(() => {
    if (preselected && EVENTS.some((e) => e.id === preselected)) {
      setSelectedEventId(preselected);
      setStep("details");
    }
  }, [preselected]);

  async function handlePay() {
    if (!selectedEvent || !form.name || !form.email) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          name: form.name,
          phone: form.phone,
          eventId: selectedEvent.id,
          amount: selectedEvent.price * 100, // kobo
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Payment init failed");

      if (data.authorization_url) {
        window.location.href = data.authorization_url;
      } else {
        throw new Error("No authorization URL returned");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-10 max-w-2xl">
        {/* Progress */}
        <div className="mb-8 flex items-center justify-center gap-2">
          {(["select", "details", "pay"] as Step[]).map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                  step === s
                    ? "bg-primary text-primary-foreground"
                    : ["select", "details", "pay"].indexOf(step) > i
                    ? "bg-primary/20 text-primary"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {i + 1}
              </div>
              {i < 2 && <div className="h-0.5 w-8 bg-muted" />}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {step === "select" && (
            <motion.div
              key="select"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div className="text-center mb-6">
                <h1 className="text-2xl font-bold">Choose your event</h1>
                <p className="text-muted-foreground mt-1">Select a ticket to continue</p>
              </div>
              {EVENTS.map((event) => (
                <Card
                  key={event.id}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    selectedEventId === event.id ? "ring-2 ring-primary" : ""
                  }`}
                  onClick={() => setSelectedEventId(event.id)}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg">{event.title}</CardTitle>
                      <Badge>{formatCurrency(event.price)}</Badge>
                    </div>
                    <CardDescription>{event.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    {new Date(event.date).toLocaleDateString("en-NG", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })}{" "}
                    · {event.venue}
                  </CardContent>
                </Card>
              ))}
              <Button
                className="w-full mt-4"
                size="lg"
                disabled={!selectedEventId}
                onClick={() => setStep("details")}
              >
                Continue
                <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </motion.div>
          )}

          {step === "details" && selectedEvent && (
            <motion.div
              key="details"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="text-center mb-2">
                <h1 className="text-2xl font-bold">Your details</h1>
                <p className="text-muted-foreground mt-1">Guest checkout — no account needed</p>
              </div>

              <Card>
                <CardContent className="pt-6 flex items-center gap-3">
                  <Ticket className="h-8 w-8 text-primary shrink-0" />
                  <div>
                    <p className="font-medium">{selectedEvent.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatCurrency(selectedEvent.price)}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full name *</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="name"
                      className="pl-10"
                      placeholder="Ada Okonkwo"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      className="pl-10"
                      placeholder="ada@company.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone (optional)</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="phone"
                      className="pl-10"
                      placeholder="+234 800 000 0000"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep("select")}>
                  <ArrowLeft className="mr-1 h-4 w-4" />
                  Back
                </Button>
                <Button
                  className="flex-1"
                  size="lg"
                  disabled={!form.name || !form.email}
                  onClick={() => setStep("pay")}
                >
                  Review & pay
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          )}

          {step === "pay" && selectedEvent && (
            <motion.div
              key="pay"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="text-center mb-2">
                <h1 className="text-2xl font-bold">Confirm & pay</h1>
                <p className="text-muted-foreground mt-1">Secure payment via Paystack</p>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Order summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Event</span>
                    <span className="font-medium text-right max-w-[60%]">{selectedEvent.title}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Attendee</span>
                    <span className="font-medium">{form.name}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Email</span>
                    <span className="font-medium">{form.email}</span>
                  </div>
                  <div className="border-t pt-3 flex justify-between font-semibold text-lg">
                    <span>Total</span>
                    <span className="text-primary">{formatCurrency(selectedEvent.price)}</span>
                  </div>
                </CardContent>
              </Card>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep("details")} disabled={loading}>
                  <ArrowLeft className="mr-1 h-4 w-4" />
                  Back
                </Button>
                <Button className="flex-1" size="lg" onClick={handlePay} disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Redirecting…
                    </>
                  ) : (
                    <>Pay {formatCurrency(selectedEvent.price)}</>
                  )}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}

export default function BookPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading…</div>}>
      <BookContent />
    </Suspense>
  );
}