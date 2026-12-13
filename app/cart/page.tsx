import type { Metadata } from "next";
import CartView from "@/components/sections/CartView";

export const metadata: Metadata = {
  title: "Your cart",
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
      <h1 className="mb-10 text-4xl md:text-5xl">Your cart</h1>
      <CartView />
    </div>
  );
}
