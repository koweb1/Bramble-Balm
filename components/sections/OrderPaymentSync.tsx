"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/hooks/useCart";
import type { PaymentStatus } from "@/types/order";

type Props = {
  orderId: string;
  paymentStatus: PaymentStatus;
};

export default function OrderPaymentSync({ orderId, paymentStatus }: Props) {
  const router = useRouter();
  const { clearCart } = useCart();
  const [gaveUp, setGaveUp] = useState(false);

  // Empty the cart once, right after returning from Paystack with a paid order.
  useEffect(() => {
    if (paymentStatus !== "paid") return;

    const params = new URLSearchParams(window.location.search);
    if (params.has("reference") || params.has("trxref")) {
      clearCart();
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, [paymentStatus, clearCart]);

  // While pending, ask the server to verify the payment with Paystack.
  useEffect(() => {
    if (paymentStatus !== "pending") return;

    let cancelled = false;

    async function verify() {
      for (let attempt = 0; attempt < 4 && !cancelled; attempt++) {
        try {
          const response = await fetch(`/api/orders/${orderId}/verify`, {
            method: "POST",
          });

          if (response.ok) {
            const data = (await response.json()) as { paymentStatus: string };

            if (data.paymentStatus !== "pending") {
              router.refresh();
              return;
            }
          }
        } catch {
          // Network hiccup: try again below.
        }

        await new Promise((resolve) => setTimeout(resolve, 2500));
      }

      if (!cancelled) setGaveUp(true);
    }

    void verify();

    return () => {
      cancelled = true;
    };
  }, [orderId, paymentStatus, router]);

  if (paymentStatus !== "pending") return null;

  return (
    <div
      role="status"
      className="mt-6 rounded-lg border border-noir/20 p-5 text-sm"
    >
      {gaveUp ? (
        <>
          <p>
            We could not confirm a payment for this order. If you cancelled, you
            can go back to your cart and try again. If you were charged, please
            do not pay again: refresh this page in a minute.
          </p>
          <Link
            href="/cart"
            className="mt-3 inline-block underline underline-offset-4"
          >
            Back to cart
          </Link>
        </>
      ) : (
        <p>Confirming your payment&hellip; this usually takes a few seconds.</p>
      )}
    </div>
  );
}
