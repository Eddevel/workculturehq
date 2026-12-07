import QRCode from "qrcode";
import { jsPDF } from "jspdf";
import { generateTicketCode } from "@/lib/utils";
import type { Ticket, Event } from "@/types";

/**
 * Generate a unique ticket + QR code string
 */
export async function createTicketData(params: {
  event: Event;
  userName: string;
  userEmail: string;
  userPhone?: string;
  transactionRef: string;
  amountPaid: number;
}): Promise<Ticket> {
  const qrCodeString = generateTicketCode("WCH");

  // Generate QR as base64 PNG
  const qrCodeDataUrl = await QRCode.toDataURL(qrCodeString, {
    width: 300,
    margin: 2,
    color: { dark: "#0c4a6e", light: "#ffffff" },
  });

  const ticket: Ticket = {
    id: qrCodeString,
    eventId: params.event.id,
    eventTitle: params.event.title,
    userName: params.userName,
    userEmail: params.userEmail,
    userPhone: params.userPhone,
    qrCodeString,
    qrCodeDataUrl,
    status: "valid",
    transactionRef: params.transactionRef,
    amountPaid: params.amountPaid,
    createdAt: new Date().toISOString(),
  };

  return ticket;
}

/**
 * Generate a clean PDF ticket
 */
export async function generateTicketPDF(ticket: Ticket): Promise<Blob> {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [100, 160], // ticket size
  });

  // Background
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, 100, 160, "F");

  // Header bar
  doc.setFillColor(14, 165, 233); // primary
  doc.rect(0, 0, 100, 28, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("WorkCulture HQ", 50, 12, { align: "center" });
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text("Official Ticket", 50, 20, { align: "center" });

  // Event title
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  const titleLines = doc.splitTextToSize(ticket.eventTitle, 85);
  doc.text(titleLines, 50, 40, { align: "center" });

  // Attendee
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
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

  // QR Code
  if (ticket.qrCodeDataUrl) {
    doc.addImage(ticket.qrCodeDataUrl, "PNG", 25, 78, 50, 50);
  }

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text("Present this QR at the entrance", 50, 138, { align: "center" });
  doc.text(`Paid: ₦${ticket.amountPaid.toLocaleString()}`, 50, 145, { align: "center" });
  doc.text(new Date(ticket.createdAt).toLocaleDateString("en-NG"), 50, 151, {
    align: "center",
  });

  return doc.output("blob");
}

/**
 * Convert PDF blob to base64 (useful for email attachments)
 */
export async function pdfToBase64(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer();
  return Buffer.from(buffer).toString("base64");
}