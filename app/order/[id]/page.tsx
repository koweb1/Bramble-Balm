import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import OrderPaymentSync from "@/components/sections/OrderPaymentSync";
import Button from "@/components/ui/Button";
import ProductImage from "@/components/ui/ProductImage";
import { getOrderById } from "@/services/orders";
import { formatNaira } from "@/utils/money";
import type { PaymentStatus } from "@/types/order";

type Props = { params: Promise<{ id: string }> };

export const metadata: Metadata = {
  title: "Your order",
  robots: { index: false, follow: false },
};

const paymentLabels: Record<PaymentStatus, string> = {
  paid: "Paid",
  pending: "Awaiting confirmation",
  failed: "Not completed",
};

async function OrderDetails({ params }: Props) {
  // Orders are private and change often, so always render per request.
  await connection();

  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) notFound();

  const firstName = order.contact.name.split(" ")[0];

  return (
    <>
      {order.paymentStatus === "paid" && (
        <>
          <h1 className="text-4xl md:text-5xl">Thank you, {firstName}.</h1>
          <p className="mt-4 max-w-xl text-noir/80">
            Your order is confirmed. Keep this page&rsquo;s link: it is how you
            can check your order later.
          </p>
        </>
      )}
      {order.paymentStatus === "pending" && (
        <h1 className="text-4xl md:text-5xl">Order received</h1>
      )}
      {order.paymentStatus === "failed" && (
        <>
          <h1 className="text-4xl md:text-5xl">Payment not completed</h1>
          <p className="mt-4 max-w-xl text-noir/80">
            Your payment did not go through. Your cart is still saved, so you
            can try again.
          </p>
          <div className="mt-6">
            <Button href="/cart">Back to cart</Button>
          </div>
        </>
      )}

      <OrderPaymentSync
        orderId={order.id}
        paymentStatus={order.paymentStatus}
      />

      <dl className="mt-10 grid gap-6 border-y border-noir/15 py-6 sm:grid-cols-3">
        <div>
          <dt className="text-sm text-noir/70">Order number</dt>
          <dd className="mt-1 font-medium">{order.number}</dd>
        </div>
        <div>
          <dt className="text-sm text-noir/70">Payment</dt>
          <dd className="mt-1 font-medium">
            {paymentLabels[order.paymentStatus]}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-noir/70">Order status</dt>
          <dd className="mt-1 font-medium">{order.status}</dd>
        </div>
      </dl>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_20rem]">
        <section aria-labelledby="order-items">
          <h2 id="order-items" className="text-2xl">
            Items
          </h2>
          <ul className="mt-4 divide-y divide-noir/15 border-y border-noir/15">
            {order.items.map((item) => (
              <li key={item.productId} className="flex gap-4 py-4">
                <div className="relative h-24 w-20 shrink-0 overflow-hidden bg-plum">
                  <ProductImage src={item.image} alt="" sizes="80px" compact />
                </div>
                <div className="flex flex-1 justify-between gap-4 text-sm">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-noir/70">
                      Qty {item.quantity} &middot; {formatNaira(item.price)}{" "}
                      each
                    </p>
                  </div>
                  <p>{formatNaira(item.price * item.quantity)}</p>
                </div>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{formatNaira(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Delivery ({order.zone.name})</dt>
              <dd>{formatNaira(order.deliveryFee)}</dd>
            </div>
            <div className="flex justify-between border-t border-noir/15 pt-3 text-base font-medium">
              <dt>Total</dt>
              <dd>{formatNaira(order.total)}</dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="order-delivery">
          <h2 id="order-delivery" className="text-2xl">
            Delivery details
          </h2>
          <address className="mt-4 space-y-1 text-sm not-italic text-noir/80">
            <p className="font-medium text-noir">{order.contact.name}</p>
            <p>{order.address.line1}</p>
            <p>
              {order.address.city}, {order.address.state}
            </p>
            <p>{order.contact.phone}</p>
            <p>{order.contact.email}</p>
          </address>
        </section>
      </div>

      <div className="mt-12">
        <Link
          href="/shop"
          className="underline underline-offset-4 hover:text-wine"
        >
          Continue shopping
        </Link>
      </div>
    </>
  );
}

export default function OrderPage({ params }: Props) {
  return (
    <div className="mx-auto max-w-5xl px-5 py-12 md:px-8 md:py-16">
      <Suspense
        fallback={
          <p className="py-20 text-center text-noir/70" role="status">
            Loading your order&hellip;
          </p>
        }
      >
        <OrderDetails params={params} />
      </Suspense>
    </div>
  );
}
