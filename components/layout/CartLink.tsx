"use client";

import Link from "next/link";
import { FiShoppingBag } from "react-icons/fi";
import { useCart } from "@/hooks/useCart";

export default function CartLink() {
  const { totalItems, ready } = useCart();
  const count = ready ? totalItems : 0;

  return (
    <Link
      href="/cart"
      aria-label={count > 0 ? `Cart, ${count} items` : "Cart"}
      className="relative inline-flex h-11 w-11 items-center justify-center transition-colors duration-500 ease-luxe hover:text-gold md:h-auto md:w-auto md:gap-2 md:py-2"
    >
      <FiShoppingBag aria-hidden="true" size={20} className="md:hidden" />
      <span className="hidden md:inline">Cart</span>
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute right-0 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-medium text-noir md:static md:h-5 md:min-w-5 md:text-xs"
        >
          {count}
        </span>
      )}
    </Link>
  );
}
