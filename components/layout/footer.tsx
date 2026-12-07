import Link from "next/link";
import { Ticket } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2 font-bold text-lg">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Ticket className="h-4 w-4" />
              </div>
              WorkCultureHQ
            </div>
            <p className="text-sm text-muted-foreground max-w-xs">
              Africa&apos;s premier 9-5 community. Connecting professionals across the continent through events, growth, and culture.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-3">Explore</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/#events" className="hover:text-foreground transition-colors">Upcoming Events</Link></li>
              <li><Link href="/book" className="hover:text-foreground transition-colors">Get Tickets</Link></li>
              <li><Link href="/#about" className="hover:text-foreground transition-colors">About Us</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-3">Access</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/admin" className="hover:text-foreground transition-colors">Admin Dashboard</Link></li>
              <li><Link href="/agent" className="hover:text-foreground transition-colors">Agent Scanner</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-3">Contact</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>Lagos, Nigeria</li>
              <li>
                <a href="mailto:hello@workculturehq.com" className="hover:text-foreground transition-colors">
                  hello@workculturehq.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t pt-6 text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} WorkCulture HQ. Built for Africa&apos;s workforce.
        </div>
      </div>
    </footer>
  );
}