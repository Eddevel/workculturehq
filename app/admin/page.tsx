"use client";

import { useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Ticket,
  Users,
  ScanLine,
  Plus,
  TrendingUp,
  CheckCircle2,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCurrency } from "@/lib/utils";

const stats = {
  totalRevenue: 2845000,
  totalTicketsSold: 160,
  totalCheckIns: 94,
  activeEvents: 2,
};

const recentTickets = [
  { id: "WCH-ABC123", name: "Chioma Adeyemi", email: "chioma@example.com", event: "Leadership Roundtable", status: "valid", amount: 15000 },
  { id: "WCH-DEF456", name: "Tunde Bakare", email: "tunde@example.com", event: "Leadership Roundtable", status: "used", amount: 15000 },
  { id: "WCH-GHI789", name: "Amara Okafor", email: "amara@example.com", event: "Summit 2026", status: "valid", amount: 35000 },
];

const events = [
  { id: "demo-1", title: "After Hours: Leadership Roundtable", price: 15000, capacity: 80, sold: 42, isActive: true },
  { id: "demo-2", title: "WorkCulture Summit 2026", price: 35000, capacity: 300, sold: 118, isActive: true },
];

type Tab = "overview" | "events" | "attendees" | "scanner";

export default function AdminDashboard() {
  const [tab, setTab] = useState<Tab>("overview");
  const [showNewEvent, setShowNewEvent] = useState(false);

  return (
    <div className="min-h-screen bg-muted/30 flex">
      <aside className="hidden md:flex w-60 flex-col border-r bg-background">
        <div className="p-4 border-b font-bold text-lg flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center text-sm">
            WC
          </div>
          Admin
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {[
            { id: "overview" as Tab, label: "Overview", icon: LayoutDashboard },
            { id: "events" as Tab, label: "Events", icon: Calendar },
            { id: "attendees" as Tab, label: "Attendees", icon: Users },
            { id: "scanner" as Tab, label: "Scanner", icon: ScanLine },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                tab === item.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t">
          <Button variant="outline" className="w-full" size="sm" asChild>
            <Link href="/">Back to site</Link>
          </Button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b bg-background flex items-center justify-between px-4 md:px-6">
          <h1 className="font-semibold capitalize">{tab}</h1>
          <div className="flex gap-2 md:hidden">
            {(["overview", "events", "attendees", "scanner"] as Tab[]).map((t) => (
              <Button
                key={t}
                size="sm"
                variant={tab === t ? "default" : "ghost"}
                onClick={() => setTab(t)}
              >
                {t[0].toUpperCase()}
              </Button>
            ))}
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6 overflow-auto">
          {tab === "overview" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: "Revenue", value: formatCurrency(stats.totalRevenue), icon: TrendingUp },
                  { label: "Tickets sold", value: stats.totalTicketsSold, icon: Ticket },
                  { label: "Check-ins", value: stats.totalCheckIns, icon: CheckCircle2 },
                  { label: "Active events", value: stats.activeEvents, icon: Calendar },
                ].map((s) => (
                  <Card key={s.label}>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardDescription>{s.label}</CardDescription>
                      <s.icon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{s.value}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Recent tickets</CardTitle>
                  <CardDescription>Latest purchases and check-in status</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {recentTickets.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between rounded-lg border p-3 text-sm"
                      >
                        <div>
                          <p className="font-medium">{t.name}</p>
                          <p className="text-muted-foreground text-xs">{t.email} · {t.event}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">{formatCurrency(t.amount)}</span>
                          <Badge variant={t.status === "used" ? "secondary" : "success"}>
                            {t.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {tab === "events" && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold">Ticket management</h2>
                <Button size="sm" onClick={() => setShowNewEvent(!showNewEvent)}>
                  <Plus className="h-4 w-4 mr-1" />
                  New event
                </Button>
              </div>

              {showNewEvent && (
                <Card>
                  <CardHeader>
                    <CardTitle>Create event</CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Title</Label>
                      <Input placeholder="Event title" />
                    </div>
                    <div className="space-y-2">
                      <Label>Price (NGN)</Label>
                      <Input type="number" placeholder="15000" />
                    </div>
                    <div className="space-y-2">
                      <Label>Capacity</Label>
                      <Input type="number" placeholder="100" />
                    </div>
                    <div className="space-y-2">
                      <Label>Venue</Label>
                      <Input placeholder="Lagos" />
                    </div>
                    <div className="sm:col-span-2 space-y-2">
                      <Label>Description</Label>
                      <Input placeholder="Short description" />
                    </div>
                    <div className="sm:col-span-2 flex gap-2">
                      <Button>Save event</Button>
                      <Button variant="outline" onClick={() => setShowNewEvent(false)}>
                        Cancel
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="grid gap-4">
                {events.map((e) => (
                  <Card key={e.id}>
                    <CardContent className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold">{e.title}</p>
                          <Badge variant={e.isActive ? "success" : "secondary"}>
                            {e.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {formatCurrency(e.price)} · {e.sold}/{e.capacity} sold
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">Edit</Button>
                        <Button size="sm" variant="destructive">Delete</Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {tab === "attendees" && (
            <Card>
              <CardHeader>
                <CardTitle>All attendees</CardTitle>
                <CardDescription>Full list of ticket holders</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {recentTickets.map((t) => (
                    <div
                      key={t.id}
                      className="grid grid-cols-2 md:grid-cols-4 gap-2 rounded-lg border p-3 text-sm"
                    >
                      <div>
                        <p className="font-medium">{t.name}</p>
                        <p className="text-xs text-muted-foreground">{t.id}</p>
                      </div>
                      <div className="text-muted-foreground truncate">{t.email}</div>
                      <div className="hidden md:block text-muted-foreground">{t.event}</div>
                      <div className="flex justify-end">
                        <Badge variant={t.status === "used" ? "secondary" : "success"}>
                          {t.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {tab === "scanner" && (
            <div className="text-center py-12 space-y-4">
              <ScanLine className="h-12 w-12 mx-auto text-primary" />
              <h2 className="text-xl font-semibold">Open the agent scanner</h2>
              <p className="text-muted-foreground max-w-md mx-auto">
                Admins have full access to the mobile-optimized scanner used by agents at the door.
              </p>
              <Button size="lg" asChild>
                <Link href="/agent">Launch scanner</Link>
              </Button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}