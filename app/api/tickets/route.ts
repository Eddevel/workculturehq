import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const eventId = req.nextUrl.searchParams.get("eventId");

  return NextResponse.json({
    tickets: [
      {
        id: "WCH-DEMO001",
        eventId: eventId || "demo-1",
        userName: "Demo User",
        userEmail: "demo@example.com",
        status: "valid",
        amountPaid: 15000,
        createdAt: new Date().toISOString(),
      },
    ],
  });
}