"use client";

import { Download, Ticket as TicketIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { QRCodeDisplay } from "./QRCodeDisplay";
import { downloadTicketPDF } from "./TicketPDF";
import { formatCurrency } from "@/lib/utils";
import type { Ticket } from "@/types";

interface TicketCardProps {
  ticket: Ticket;
  showDownload?: boolean;
}

export function TicketCard({ ticket, showDownload = true }: TicketCardProps) {
  return (
    <Card className="overflow-hidden">
      <div className="h-1.5 bg-gradient-to-r from-primary to-accent" />
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <TicketIcon className="h-5 w-5 text-primary" />
            {ticket.eventTitle}
          </CardTitle>
          <Badge variant={ticket.status === "valid" ? "success" : "secondary"}>
            {ticket.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm space-y-1">
          <p>
            <span className="text-muted-foreground">Name:</span>{" "}
            <span className="font-medium">{ticket.userName}</span>
          </p>
          <p>
            <span className="text-muted-foreground">Email:</span>{" "}
            <span className="font-medium">{ticket.userEmail}</span>
          </p>
          <p>
            <span className="text-muted-foreground">Ticket ID:</span>{" "}
            <span className="font-mono text-xs">{ticket.qrCodeString}</span>
          </p>
          <p>
            <span className="text-muted-foreground">Amount:</span>{" "}
            <span className="font-medium">{formatCurrency(ticket.amountPaid)}</span>
          </p>
        </div>

        <div className="flex justify-center py-2">
          <QRCodeDisplay value={ticket.qrCodeString} size={180} />
        </div>

        {showDownload && (
          <Button
            className="w-full"
            variant="outline"
            onClick={() => downloadTicketPDF(ticket)}
          >
            <Download className="mr-2 h-4 w-4" />
            Download PDF Ticket
          </Button>
        )}
      </CardContent>
    </Card>
  );
}