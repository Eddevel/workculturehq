"use client";

import { jsPDF } from "jspdf";
import type { Ticket } from "@/types";

/**
 * Generate and download a PDF ticket
 */
export async function downloadTicketPDF(ticket: Ticket) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [100, 160],
  });

  // Header
  doc.setFillColor(14, 165, 233);
  doc.rect(0, 0, 100, 28, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("WorkCulture HQ", 50, 12, { align: "center" });
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text("Official Ticket", 50, 20, { align: "center" });

  // Event
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  const titleLines = doc.splitTextToSize(ticket.eventTitle, 85);
  doc.text(titleLines, 50, 40, { align: "center" });

  // Attendee
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text("ATTENDEE", 50, 55, { align: "center" });
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text(ticket.userName, 50, 62, { align: "center" });

  // Ticket ID
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(ticket.qrCodeString, 50, 70, { align: "center" });

  // QR image
  if (ticket.qrCodeDataUrl) {
    doc.addImage(ticket.qrCodeDataUrl, "PNG", 25, 78, 50, 50);
  }

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text("Present this QR at the entrance", 50, 138, { align: "center" });
  doc.text(`Paid: ₦${ticket.amountPaid.toLocaleString()}`, 50, 145, {
    align: "center",
  });
  doc.text(new Date(ticket.createdAt).toLocaleDateString("en-NG"), 50, 151, {
    align: "center",
  });

  doc.save(`ticket-${ticket.id}.pdf`);
}