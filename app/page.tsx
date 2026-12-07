"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Users,
  Calendar,
  Sparkles,
  MapPin,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

const featuredEvents = [
  {
    id: "demo-1",
    title: "After Hours: Leadership Roundtable",
    description:
      "An intimate evening with founders and people leaders discussing culture, retention, and growth in African workplaces.",
    price: 15000,
    date: "2026-12-12T18:00:00",
    venue: "Lekki Phase 1, Lagos",
    capacity: 80,
    sold: 42,
  },
  {
    id: "demo-2",
    title: "WorkCulture Summit 2026",
    description:
      "A full-day summit featuring keynotes, workshops, and networking for professionals who want to level up their career and teams.",
    price: 35000,
    date: "2027-02-20T09:00:00",
    venue: "Victoria Island, Lagos",
    capacity: 300,
    sold: 118,
  },
];

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.5 },
};

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/5" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent" />

          <div className="container relative mx-auto px-4 py-20 md:py-32">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mx-auto max-w-3xl text-center"
            >
              <Badge variant="secondary" className="mb-6 px-4 py-1.5 text-sm">
                <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                Africa&apos;s 9-5 Community
              </Badge>
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
                Build culture.{" "}
                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  Grow together.
                </span>
              </h1>
              <p className="mt-6 text-lg text-muted-foreground md:text-xl max-w-2xl mx-auto">
                WorkCulture HQ is the professional community for ambitious people across Africa.
                Exclusive events, real connections, and tools that help teams thrive.
              </p>
              <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button size="lg" asChild className="w-full sm:w-auto">
                  <Link href="/book">
                    Get your ticket
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="w-full sm:w-auto">
                  <Link href="#events">View events</Link>
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mx-auto mt-20 grid max-w-3xl grid-cols-3 gap-6 text-center"
            >
              {[
                { label: "Members", value: "2,400+" },
                { label: "Events hosted", value: "48" },
                { label: "Cities", value: "6" },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="text-2xl md:text-3xl font-bold text-primary">{stat.value}</div>
                  <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Events */}
        <section id="events" className="py-20 md:py-28">
          <div className="container mx-auto px-4">
            <motion.div {...fadeUp} className="text-center mb-12">
              <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Upcoming events</h2>
              <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
                Curated experiences designed for professionals who care about culture and growth.
              </p>
            </motion.div>

            <div className="grid gap-6 md:grid-cols-2 max-w-5xl mx-auto">
              {featuredEvents.map((event, i) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: i * 0.1 }}
                >
                  <Card className="h-full overflow-hidden transition-shadow hover:shadow-lg">
                    <div className="h-2 bg-gradient-to-r from-primary to-accent" />
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-xl">{event.title}</CardTitle>
                        <Badge variant="secondary">{formatCurrency(event.price)}</Badge>
                      </div>
                      <CardDescription className="line-clamp-2">{event.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4" />
                          {new Date(event.date).toLocaleDateString("en-NG", {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock className="h-4 w-4" />
                          {new Date(event.date).toLocaleTimeString("en-NG", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <MapPin className="h-4 w-4" />
                          {event.venue}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                          {event.sold}/{event.capacity} tickets claimed
                        </span>
                        <Button size="sm" asChild>
                          <Link href={`/book?event=${event.id}`}>
                            Book now
                            <ArrowRight className="ml-1 h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            <div className="mt-10 text-center">
              <Button variant="outline" size="lg" asChild>
                <Link href="/book">Browse all tickets</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* About */}
        <section id="about" className="py-20 md:py-28 bg-muted/40">
          <div className="container mx-auto px-4">
            <motion.div {...fadeUp} className="text-center mb-14">
              <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Why WorkCulture HQ?</h2>
              <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
                We exist to make work better across Africa — one connection, one event, one team at a time.
              </p>
            </motion.div>

            <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
              {[
                {
                  icon: Users,
                  title: "Real community",
                  body: "Meet operators, founders, and people leaders who care about the same things you do.",
                },
                {
                  icon: Calendar,
                  title: "Curated events",
                  body: "Roundtables, summits, and after-hours sessions designed for substance over noise.",
                },
                {
                  icon: CheckCircle2,
                  title: "Seamless experience",
                  body: "Guest checkout, instant QR tickets, and smooth check-in so you can focus on the room.",
                },
              ].map((item, i) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="rounded-2xl border bg-background p-6 shadow-sm"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <item.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.body}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section id="community" className="py-20 md:py-28">
          <div className="container mx-auto px-4">
            <motion.div
              {...fadeUp}
              className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-primary/80 px-8 py-16 text-center text-primary-foreground md:px-16"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.15),transparent_50%)]" />
              <div className="relative">
                <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
                  Ready to join the room?
                </h2>
                <p className="mx-auto mt-4 max-w-lg text-primary-foreground/90">
                  Secure your seat at the next WorkCulture HQ event. Guest checkout — no account required.
                </p>
                <Button size="lg" variant="secondary" className="mt-8" asChild>
                  <Link href="/book">
                    Get tickets now
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}