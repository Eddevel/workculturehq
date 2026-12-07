import { NextRequest, NextResponse } from "next/server";
import { verifyTransaction } from "@/lib/paystack";
import { createTicketData, generateTicketPDF, pdfToBase64 } from "@/lib/tickets";
import { sendTicketEmail } from "@/lib/email";
import { getEventById, incrementSold } from "@/lib/firebase/events";
import { getTicketByRef, saveTicket } from "@/lib/firebase/tickets";

export async function GET(req: NextRequest) {
  try {
    const reference = req.nextUrl.searchParams.get("reference");
    if (!reference) {
      return NextResponse.json({ error: "Missing reference" }, { status: 400 });
    }

    const data = await verifyTransaction(reference);

    if (data.status !== "success") {
      return NextResponse.json(
        { error: "Payment not successful", status: data.status },
        { status: 400 }
      );
    }

    const metadata = data.metadata || {};
    const eventId = metadata.eventId || metadata.event_id;
    const userName = metadata.name || metadata.userName || data.customer?.email || "Guest";
    const userEmail = data.customer?.email || metadata.email;
    const userPhone = metadata.phone || metadata.userPhone || "";

    if (!eventId) {
      return NextResponse.json({ error: "Missing eventId on transaction" }, { status: 400 });
    }

    if (!userEmail) {
      return NextResponse.json({ error: "No email on transaction" }, { status: 400 });
    }

    // Idempotency check
    const existing = await getTicketByRef(reference);
    if (existing) {
      return NextResponse.json({
        success: true,
        ticket: existing,
        amount: existing.amountPaid,
      });
    }

    const event = await getEventById(eventId);
    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // Re-check right before saving to narrow race window with webhook
    const raceExisting = await getTicketByRef(reference);
    if (raceExisting) {
      return NextResponse.json({
        success: true,
        ticket: raceExisting,
        amount: raceExisting.amountPaid,
      });
    }

    const ticket = await createTicketData({
      event,
      userName,
      userEmail,
      userPhone,
      transactionRef: reference,
      amountPaid: Number(data.amount ?? 0) / 100,
    });

    await saveTicket(ticket);
    await incrementSold(event.id);

    try {
      const pdfBlob = await generateTicketPDF(ticket);
      const pdfBase64 = await pdfToBase64(pdfBlob);

      await sendTicketEmail({
        to: userEmail,
        userName,
        eventTitle: event.title,
        ticketId: ticket.id,
        pdfBase64,
        qrCodeDataUrl: ticket.qrCodeDataUrl,
      });
    } catch (emailErr) {
      console.error("Email/PDF failed (ticket still created):", emailErr);
    }

    return NextResponse.json({
      success: true,
      ticket,
      amount: Number(data.amount ?? 0) / 100,
      paidAt: data.paid_at,
    });
  } catch (error) {
    console.error("Paystack verify error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Verification failed" },
      { status: 500 }
    );
  }
}