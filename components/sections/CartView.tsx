"use client";

import Link from "next/link";
import { FiX } from "react-icons/fi";
import Button from "@/components/ui/Button";
import ProductImage from "@/components/ui/ProductImage";
import QuantitySelector from "@/components/ui/QuantitySelector";
import { useCart } from "@/hooks/useCart";
import { formatNaira } from "@/utils/money";
import { MAX_PER_ITEM } from "@/utils/products";

export default function CartView() {
  const { items, ready, subtotal, setQuantity, removeItem } = useCart();

  if (!ready) {
    return (
      <p className="py-20 text-center text-noir/70" role="status">
        Loading your cart&hellip;
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="font-display text-3xl">Your cart is empty</p>
        <p className="mt-3 text-noir/70">
          Find something you&rsquo;ll love in the collection.
        </p>
        <div className="mt-8">
          <Button href="/shop">Shop the collection</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_22rem]">
      <ul className="divide-y divide-noir/15 border-y border-noir/15">
        {items.map((item) => (
          <li key={item.productId} className="flex gap-4 py-6 sm:gap-6">
            <Link
              href={`/shop/${item.slug}`}
              tabIndex={-1}
              aria-hidden="true"
              className="relative block h-28 w-24 shrink-0 overflow-hidden bg-plum sm:h-32 sm:w-28"
            >
              <ProductImage src={item.image} alt="" sizes="112px" compact />
            </Link>

            <div className="flex flex-1 flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <h2 className="text-xl">
                  <Link href={`/shop/${item.slug}`} className="hover:text-wine">
                    {item.name}
                  </Link>
                </h2>
                <p className="mt-1 text-sm text-noir/70">
                  {item.size} &middot; {formatNaira(item.price)}
                </p>
                <div className="mt-4">
                  <QuantitySelector
                    value={item.quantity}
                    onChange={(quantity) =>
                      setQuantity(item.productId, quantity)
                    }
                    max={Math.min(item.maxQuantity, MAX_PER_ITEM)}
                    label={item.name}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-6 sm:flex-col sm:items-end">
                <p className="font-medium">
                  {formatNaira(item.price * item.quantity)}
                </p>
                <button
                  type="button"
                  onClick={() => removeItem(item.productId)}
                  aria-label={`Remove ${item.name} from cart`}
                  className="inline-flex min-h-11 items-center gap-1 text-sm underline underline-offset-4 hover:text-wine"
                >
                  <FiX aria-hidden="true" /> Remove
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside
        aria-labelledby="summary-heading"
        className="h-fit bg-noir/5 p-6 lg:sticky lg:top-24"
      >
        <h2 id="summary-heading" className="text-2xl">
          Order summary
        </h2>
        <dl className="mt-6 flex items-center justify-between">
          <dt>Subtotal</dt>
          <dd className="text-lg font-medium">{formatNaira(subtotal)}</dd>
        </dl>
        <p className="mt-2 text-sm text-noir/70">
          Delivery is calculated at checkout.
        </p>
        <Button href="/checkout" className="mt-6 w-full">
          Checkout
        </Button>
        <Link
          href="/shop"
          className="mt-4 inline-flex min-h-11 items-center text-sm underline underline-offset-4 hover:text-wine"
        >
          Continue shopping
        </Link>
      </aside>
    </div>
  );
}
