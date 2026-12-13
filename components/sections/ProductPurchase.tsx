"use client";

import { useState } from "react";
import AddToCartButton from "@/components/ui/AddToCartButton";
import QuantitySelector from "@/components/ui/QuantitySelector";
import { formatNaira } from "@/utils/money";
import { MAX_PER_ITEM } from "@/utils/products";
import type { Product } from "@/types/product";

export default function ProductPurchase({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);

  const soldOut = product.stock <= 0;
  const lowStock = !soldOut && product.stock <= 5;
  const max = Math.min(product.stock, MAX_PER_ITEM);

  const status = soldOut
    ? "Sold out"
    : lowStock
      ? `Only ${product.stock} left`
      : "In stock";

  return (
    <>
      <p
        className={`mt-6 text-sm font-medium ${soldOut || lowStock ? "text-wine" : "text-noir/80"}`}
        role="status"
      >
        {status}
      </p>

      {!soldOut && (
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <QuantitySelector
            value={quantity}
            onChange={setQuantity}
            max={max}
            label={product.name}
          />
          {/* Desktop button. On phones the sticky bar below is used. */}
          <div className="hidden md:block">
            <AddToCartButton product={product} quantity={quantity} />
          </div>
        </div>
      )}

      {/* Sticky add to cart for phones */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-noir/10 bg-ivory px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-noir/70">{product.name}</p>
            <p className="font-medium">
              {formatNaira(product.price * quantity)}
            </p>
          </div>
          <AddToCartButton product={product} quantity={quantity} />
        </div>
      </div>
    </>
  );
}
