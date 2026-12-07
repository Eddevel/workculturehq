// src/app/success/page.tsx
"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle2, Loader2, Home } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { TicketCard } from "@/components/tickets/TicketCard";
import type { Ticket } from "@/types";   // ← import the TYPE, not a value

function SuccessContent() {
  const searchParams = useSearchParams();
  const ref = searchParams.get("ref") || searchParams.get("reference");

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [ticket, setTicket] = useState<Ticket | null>(null);  // ← properly typed

  useEffect(() => {
    if (!ref) {
      setStatus("error");
      return;
    }

    async function verify() {
      try {
        const res = await fetch(
          `/api/paystack/verify?reference=${encodeURIComponent(ref!)}`
        );
        const data = await res.json();

        if (!res.ok) throw new Error(data.error || "Verification failed");

        setTicket(data.ticket as Ticket);
        setStatus("success");
      } catch {
        setStatus("error");
      }
    }

    verify();
  }, [ref]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 container mx-auto px-4 py-16 max-w-lg">
        {status === "loading" && (
          <div className="flex flex-col items-center gap-4 text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="text-muted-foreground">Confirming your payment…</p>
          </div>
        )}

        {status === "success" && ticket && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            <div className="text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h1 className="text-2xl font-bold">You&apos;re in!</h1>
              <p className="mt-2 text-muted-foreground">
                Payment confirmed. Your ticket is ready.
              </p>
            </div>

            {/* ticket is guaranteed to exist here */}
            <TicketCard ticket={ticket} showDownload />

            <p className="text-center text-sm text-muted-foreground">
              A copy has also been sent to <strong>{ticket.userEmail}</strong>
            </p>

            <div className="flex justify-center gap-3">
              <Button variant="outline" asChild>
                <Link href="/">
                  <Home className="mr-1 h-4 w-4" />
                  Home
                </Link>
              </Button>
              <Button asChild>
                <Link href="/book">Buy another ticket</Link>
              </Button>
            </div>
          </motion.div>
        )}

        {status === "error" && (
          <div className="space-y-4 text-center">
            <h1 className="text-2xl font-bold">Something went wrong</h1>
            <p className="text-muted-foreground">
              We couldn&apos;t confirm this payment.
              {ref && (
                <>
                  {" "}
                  If you were charged, contact support with reference:{" "}
                  <strong>{ref}</strong>
                </>
              )}
            </p>
            <Button asChild>
              <Link href="/book">Try again</Link>
            </Button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      }
    >
      <SuccessContent />
    </Suspense>
  );
}