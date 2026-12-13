import { NextResponse } from "next/server";
import { isValidSignature } from "@/lib/paystack";
import { finalizeOrderPayment, getOrderByPaymentRef } from "@/services/orders";

type PaystackEvent = {
  event?: string;
  data?: { reference?: string };
};

export async function POST(request: Request) {
  // The signature is computed over the exact raw body, so read it as text.
  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");

  if (!isValidSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let event: PaystackEvent;

  try {
    event = JSON.parse(rawBody) as PaystackEvent;
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  if (event.event === "charge.success" && event.data?.reference) {
    try {
      const order = await getOrderByPaymentRef(event.data.reference);
      // finalizeOrderPayment re-verifies with Paystack and is safe to repeat.
      if (order) await finalizeOrderPayment(order.id);
    } catch (error) {
      console.error("Paystack webhook failed", error);
      // A 500 makes Paystack retry later.
      return NextResponse.json({ error: "Processing failed" }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
