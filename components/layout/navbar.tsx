"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Ticket, Shield, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";

const navLinks = [
  { href: "/#events", label: "Events" },
  { href: "/#about", label: "About" },
  { href: "/#community", label: "Community" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Ticket className="h-5 w-5" />
          </div>
          <span>
            WorkCulture<span className="text-primary">HQ</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/agent">
              <ScanLine className="h-4 w-4" />
              Agent
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin">
              <Shield className="h-4 w-4" />
              Admin
            </Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/book">Get Tickets</Link>
          </Button>
        </div>

        <button className="md:hidden p-2" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t bg-background"
          >
            <div className="container mx-auto flex flex-col gap-2 px-4 py-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t pt-3">
                <Button variant="outline" asChild>
                  <Link href="/agent" onClick={() => setOpen(false)}>Agent Scanner</Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/admin" onClick={() => setOpen(false)}>Admin Dashboard</Link>
                </Button>
                <Button asChild>
                  <Link href="/book" onClick={() => setOpen(false)}>Get Tickets</Link>
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}