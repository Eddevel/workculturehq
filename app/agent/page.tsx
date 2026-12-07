"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, AlertTriangle, Camera, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

type ScanResult = {
  status: "valid" | "used" | "invalid";
  message: string;
  ticketId?: string;
  attendee?: string;
};

export default function AgentScannerPage() {
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [lastScanned, setLastScanned] = useState<string | null>(null);
  const scannerRef = useRef<HTMLDivElement>(null);
  const html5QrCodeRef = useRef<{ stop: () => Promise<void>; clear: () => void } | null>(null);

  async function startScanner() {
    if (!scannerRef.current) return;
    setScanning(true);
    setResult(null);

    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const scanner = new Html5Qrcode("qr-reader");
      html5QrCodeRef.current = scanner;

      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        async (decodedText) => {
          if (decodedText === lastScanned) return;
          setLastScanned(decodedText);
          await handleScan(decodedText);
        },
        () => {}
      );
    } catch (err) {
      console.error(err);
      setResult({ status: "invalid", message: "Camera access denied or unavailable" });
      setScanning(false);
    }
  }

  async function stopScanner() {
    if (html5QrCodeRef.current) {
      try {
        await html5QrCodeRef.current.stop();
        html5QrCodeRef.current.clear();
      } catch {
        // ignore
      }
      html5QrCodeRef.current = null;
    }
    setScanning(false);
  }

  async function handleScan(code: string) {
    try {
      const res = await fetch("/api/tickets/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qrCode: code }),
      });
      const data = await res.json();

      if (data.status === "valid") {
        setResult({
          status: "valid",
          message: "Check-in successful",
          ticketId: data.ticketId,
          attendee: data.attendee,
        });
        setTimeout(() => {
          setResult(null);
          setLastScanned(null);
        }, 2500);
      } else if (data.status === "used") {
        setResult({
          status: "used",
          message: "Ticket already used",
          ticketId: data.ticketId,
          attendee: data.attendee,
        });
      } else {
        setResult({ status: "invalid", message: data.message || "Invalid ticket" });
      }
    } catch {
      // Demo fallback
      if (code.startsWith("WCH-")) {
        setResult({
          status: "valid",
          message: "Check-in successful (demo)",
          ticketId: code,
          attendee: "Demo Guest",
        });
        setTimeout(() => {
          setResult(null);
          setLastScanned(null);
        }, 2500);
      } else {
        setResult({ status: "invalid", message: "Unrecognized QR code" });
      }
    }
  }

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col">
      <header className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
        <div className="flex items-center gap-2 font-semibold">
          <Camera className="h-5 w-5 text-sky-400" />
          Agent Scanner
        </div>
        <Button variant="ghost" size="sm" className="text-zinc-400 hover:text-white" asChild>
          <Link href="/">
            <LogOut className="h-4 w-4 mr-1" />
            Exit
          </Link>
        </Button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-4 gap-6">
        <div className="w-full max-w-sm">
          <div
            id="qr-reader"
            ref={scannerRef}
            className="overflow-hidden rounded-2xl bg-zinc-900 aspect-square"
          />
        </div>

        {!scanning && (
          <Button size="lg" className="w-full max-w-sm" onClick={startScanner}>
            <Camera className="mr-2 h-5 w-5" />
            Start camera
          </Button>
        )}

        {scanning && (
          <Button size="lg" variant="outline" className="w-full max-w-sm border-zinc-700" onClick={stopScanner}>
            Stop scanner
          </Button>
        )}

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full max-w-sm"
            >
              <Card
                className={`border-0 ${
                  result.status === "valid"
                    ? "bg-green-600 animate-pulse-success"
                    : result.status === "used"
                    ? "bg-amber-600"
                    : "bg-red-600 animate-pulse-error"
                }`}
              >
                <CardContent className="pt-6 flex flex-col items-center gap-2 text-white text-center">
                  {result.status === "valid" && <CheckCircle2 className="h-12 w-12" />}
                  {result.status === "used" && <AlertTriangle className="h-12 w-12" />}
                  {result.status === "invalid" && <XCircle className="h-12 w-12" />}
                  <p className="text-xl font-bold">{result.message}</p>
                  {result.attendee && <p className="text-white/90">{result.attendee}</p>}
                  {result.ticketId && (
                    <Badge variant="secondary" className="mt-1">
                      {result.ticketId}
                    </Badge>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="text-xs text-zinc-500 text-center max-w-xs">
          Point the camera at a ticket QR code. Valid tickets will check in automatically.
        </p>
      </main>
    </div>
  );
}