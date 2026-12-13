import type { Metadata } from "next";
import Link from "next/link";
import CheckoutForm from "@/components/sections/CheckoutForm";
import { getDeliveryZones } from "@/services/delivery";

export const metadata: Metadata = {
  title: "Checkout",
};

export default async function CheckoutPage() {
  const zones = await getDeliveryZones();

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
      <h1 className="text-4xl md:text-5xl">Checkout</h1>
      <p className="mt-3 text-noir/70">
        No account needed. You can check out as a guest, or{" "}
        <Link
          href="/login?next=/checkout"
          className="underline underline-offset-4 hover:text-wine"
        >
          log in
        </Link>{" "}
        to keep this order in your history.
      </p>
      <p className="mb-10 mt-4 max-w-2xl rounded-lg border border-noir/20 p-4 text-sm text-noir/80">
        This is a concept store in test mode. No real money is charged and
        nothing will be shipped, so please use made-up contact and address
        details.
      </p>
      <CheckoutForm zones={zones} />
    </div>
  );
}
