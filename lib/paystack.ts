const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY!;
const PAYSTACK_BASE = "https://api.paystack.co";

export interface InitializePaymentParams {
  email: string;
  amount: number; // kobo
  reference?: string;
  metadata?: Record<string, unknown>;
  callback_url?: string;
}

export async function initializeTransaction(params: InitializePaymentParams) {
  const res = await fetch(`${PAYSTACK_BASE}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${PAYSTACK_SECRET}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: params.email,
      amount: params.amount,
      reference: params.reference,
      metadata: params.metadata,
      callback_url: params.callback_url,
      currency: "NGN",
    }),
  });

  const data = await res.json();
  if (!data.status) throw new Error(data.message || "Failed to initialize payment");
  return data.data as {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

export async function verifyTransaction(reference: string) {
  const res = await fetch(
    `${PAYSTACK_BASE}/transaction/verify/${encodeURIComponent(reference)}`,
    { headers: { Authorization: `Bearer ${PAYSTACK_SECRET}` } }
  );
  const data = await res.json();
  if (!data.status) throw new Error(data.message || "Failed to verify payment");
  return data.data;
}

export function generateReference(prefix = "WCH") {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}