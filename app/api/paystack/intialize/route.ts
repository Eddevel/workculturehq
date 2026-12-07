import { NextRequest, NextResponse } from "next/server";
import { initializeTransaction, generateReference } from "@/lib/paystack";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, name, phone, eventId, amount } = body;

    if (!email || !name || !eventId || !amount) {
      return NextResponse.json(
        { error: "Missing required fields: email, name, eventId, amount" },
        { status: 400 }
      );
    }

    const reference = generateReference();
    const callbackUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/success?ref=${reference}`;

    const data = await initializeTransaction({
      email,
      amount,
      reference,
      callback_url: callbackUrl,
      metadata: {
        name,
        phone: phone || "",
        eventId,
        custom_fields: [
          { display_name: "Event ID", variable_name: "event_id", value: eventId },
          { display_name: "Attendee", variable_name: "attendee_name", value: name },
        ],
      },
    });

    return NextResponse.json({
      authorization_url: data.authorization_url,
      access_code: data.access_code,
      reference: data.reference,
    });
  } catch (error) {
    console.error("Paystack initialize error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Payment initialization failed" },
      { status: 500 }
    );
  }
}