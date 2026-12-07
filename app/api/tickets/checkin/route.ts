import { NextRequest, NextResponse } from "next/server";
import { getTicketByQR, checkInTicket } from "@/lib/firebase/tickets";

export async function POST(req: NextRequest) {
  try {
    const { qrCode, agentId } = await req.json();

    if (!qrCode || typeof qrCode !== "string") {
      return NextResponse.json(
        { status: "invalid", message: "Missing QR code" },
        { status: 400 }
      );
    }

    const ticket = await getTicketByQR(qrCode);

    if (!ticket) {
      return NextResponse.json({
        status: "invalid",
        message: "Unrecognized ticket",
      });
    }

    const result = await checkInTicket(ticket.id, agentId || "agent");

    return NextResponse.json({
      status: result.status,
      message: result.message,
      ticketId: ticket.id,
      attendee: ticket.userName,
      checkedInAt: result.ticket?.checkedInAt,
    });
  } catch (error) {
    console.error("Check-in error:", error);
    return NextResponse.json(
      { status: "invalid", message: "Server error during check-in" },
      { status: 500 }
    );
  }
}