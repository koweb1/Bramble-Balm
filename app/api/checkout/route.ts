import { NextResponse } from "next/server";
import { initializeTransaction } from "@/lib/paystack";
import { attachOrderToUser } from "@/services/account";
import { CheckoutError, createPendingOrder } from "@/services/orders";
import { getSessionUser } from "@/services/session";
import { validateCheckoutInput } from "@/utils/checkout";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = validateCheckoutInput(body);

  if (!parsed.ok) {
    return NextResponse.json(
      { error: "Please check your details.", fieldErrors: parsed.errors },
      { status: 400 },
    );
  }

  try {
    // Guests can still check out. Logged-in customers get the order in their history.
    const user = await getSessionUser();
    const order = await createPendingOrder(parsed.data);

    if (user) {
      await attachOrderToUser(order.id, user.uid).catch((error) => {
        console.error("Could not link order to user", error);
      });
    }

    const origin = new URL(request.url).origin;

    const transaction = await initializeTransaction({
      email: order.contact.email,
      amount: order.total,
      reference: order.paymentRef,
      callbackUrl: `${origin}/order/${order.id}`,
      metadata: { orderId: order.id, orderNumber: order.number },
    });

    return NextResponse.json({
      authorizationUrl: transaction.authorization_url,
    });
  } catch (error) {
    if (error instanceof CheckoutError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }

    const message = error instanceof Error ? error.message : String(error);

    // Setup problems are logged clearly, so the Vercel logs say exactly what to fix.
    if (message.includes("PAYSTACK_SECRET_KEY")) {
      console.error(
        "Checkout blocked: Paystack is not set up correctly.",
        message,
      );
      return NextResponse.json(
        {
          error:
            "Payments are not available right now. Please try again later.",
        },
        { status: 503 },
      );
    }

    if (message.startsWith("Paystack ")) {
      console.error(
        "Checkout blocked: Paystack rejected the request.",
        message,
      );
      return NextResponse.json(
        {
          error:
            "The payment provider could not start this payment. Please try again in a moment.",
        },
        { status: 502 },
      );
    }

    console.error("Checkout failed", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
