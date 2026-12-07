import { NextRequest, NextResponse } from "next/server";
import { createTicketData, generateTicketPDF, pdfToBase64 } from "@/lib/tickets";
import { sendTicketEmail } from "@/lib/email";
import { getEventById, incrementSold } from "@/lib/firebase/events";
import { getTicketByRef, saveTicket } from "@/lib/firebase/tickets";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) {
    return NextResponse.json({ error: "Missing Paystack secret" }, { status: 500 });
  }

  const body = await req.text();
  const signature = req.headers.get("x-paystack-signature") || "";

  const hash = crypto
    .createHmac("sha512", secret)
    .update(body)
    .digest("hex");

  const sigBuf = Buffer.from(signature, "utf8");
  const hashBuf = Buffer.from(hash, "utf8");
  if (sigBuf.length !== hashBuf.length || !crypto.timingSafeEqual(sigBuf, hashBuf)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const payload = JSON.parse(body);

  if (payload.event === "charge.success") {
    const data = payload.data || {};
    const metadata = data.metadata || {};
    const eventId = metadata.eventId || metadata.event_id;
    const reference = data.reference;

    if (!eventId || !reference) {
      return NextResponse.json({ error: "Missing eventId or reference" }, { status: 400 });
    }

    const existingTicket = await getTicketByRef(reference);
    if (existingTicket) {
      return NextResponse.json({ received: true, duplicate: true });
    }

    const foundEvent = await getEventById(eventId);
    if (!foundEvent) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    const ticket = await createTicketData({
      event: foundEvent,
      userName: metadata.name || metadata.userName || data.customer?.email || "Attendee",
      userEmail: data.customer?.email || metadata.email,
      userPhone: metadata.phone || metadata.userPhone,
      transactionRef: reference,
      amountPaid: Number(data.amount ?? 0) / 100,
    });

    await saveTicket(ticket);
    await incrementSold(foundEvent.id);

    try {
      const pdfBlob = await generateTicketPDF(ticket);
      const pdfBase64 = await pdfToBase64(pdfBlob);

      await sendTicketEmail({
        to: ticket.userEmail,
        userName: ticket.userName,
        eventTitle: foundEvent.title,
        ticketId: ticket.id,
        pdfBase64,
        qrCodeDataUrl: ticket.qrCodeDataUrl,
      });
    } catch (emailErr) {
      console.error("Webhook email/PDF failed (ticket still created):", emailErr);
    }
  }

  return NextResponse.json({ received: true });
}