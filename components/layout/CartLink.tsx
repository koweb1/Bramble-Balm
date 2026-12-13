"use client";

import Link from "next/link";
import { useCart } from "@/hooks/useCart";

export default function CartLink() {
  const { totalItems, ready } = useCart();
  const count = ready ? totalItems : 0;

  return (
    <Link
      href="/cart"
      aria-label={count > 0 ? `Cart, ${count} items` : "Cart"}
      className="inline-flex items-center gap-2 py-2 transition-colors duration-500 ease-luxe hover:text-gold"
    >
      Cart
      {count > 0 && (
        <span
          aria-hidden="true"
          className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-xs font-medium text-noir"
        >
          {count}
        </span>
      )}
    </Link>
  );
}
