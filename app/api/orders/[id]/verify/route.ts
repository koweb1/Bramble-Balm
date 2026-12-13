import { NextResponse } from "next/server";
import { finalizeOrderPayment } from "@/services/orders";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;

  if (!/^[a-f0-9]{32}$/.test(id)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const order = await finalizeOrderPayment(id);

    if (!order) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({
      paymentStatus: order.paymentStatus,
      status: order.status,
    });
  } catch (error) {
    console.error("Order verification failed", error);
    return NextResponse.json(
      { error: "Could not verify the payment." },
      { status: 500 },
    );
  }
}
