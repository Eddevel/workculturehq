import { NextRequest, NextResponse } from "next/server";
import { createTicketData, generateTicketPDF, pdfToBase64 } from "@/lib/tickets";
import { sendTicketEmail } from "@/lib/email";
import { DEMO_EVENTS } from "@/lib/firebase/events";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("x-paystack-signature");

  // Verify signature
  const hash = crypto
    .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY!)
    .update(body)
    .digest("hex");

  if (hash !== signature) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(body);

  if (event.event === "charge.success") {
    const data = event.data;
    const metadata = data.metadata || {};
    const eventId = metadata.eventId || metadata.event_id;
    const foundEvent = DEMO_EVENTS.find((e) => e.id === eventId);

    if (foundEvent) {
      const ticket = await createTicketData({
        event: foundEvent,
        userName: metadata.name || data.customer?.email,
        userEmail: data.customer.email,
        userPhone: metadata.phone,
        transactionRef: data.reference,
        amountPaid: data.amount / 100,
      });

      // Save to Firestore + send email (same as verify route)
      const pdfBlob = await generateTicketPDF(ticket);
      const pdfBase64 = await pdfToBase64(pdfBlob);

      await sendTicketEmail({
        to: data.customer.email,
        userName: ticket.userName,
        eventTitle: foundEvent.title,
        ticketId: ticket.id,
        pdfBase64,
        qrCodeDataUrl: ticket.qrCodeDataUrl,
      });
    }
  }

  return NextResponse.json({ received: true });
}