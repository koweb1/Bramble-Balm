"use client";

import { useEffect, useRef, useState } from "react";
import { FiCheck, FiShoppingBag } from "react-icons/fi";
import Button from "@/components/ui/Button";
import { useCart } from "@/hooks/useCart";
import { toCartItem } from "@/utils/products";
import type { Product } from "@/types/product";

type Props = {
  product: Product;
  quantity?: number;
  variant?: "primary" | "gold" | "outline";
  className?: string;
};

export default function AddToCartButton({
  product,
  quantity = 1,
  variant = "primary",
  className = "",
}: Props) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const soldOut = product.stock <= 0;

  function handleClick() {
    addItem(toCartItem(product), quantity);
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1800);
  }

  return (
    <>
      <Button
        variant={variant}
        className={className}
        onClick={handleClick}
        disabled={soldOut}
      >
        {soldOut ? (
          "Sold out"
        ) : added ? (
          <>
            <FiCheck aria-hidden="true" /> Added
          </>
        ) : (
          <>
            <FiShoppingBag aria-hidden="true" /> Add to cart
          </>
        )}
      </Button>
      <span className="sr-only" role="status">
        {added ? `${product.name} added to cart` : ""}
      </span>
    </>
  );
}
