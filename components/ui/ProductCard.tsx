import Link from "next/link";
import AddToCartButton from "@/components/ui/AddToCartButton";
import CardBottle from "@/components/ui/CardBottle";
import ProductImage from "@/components/ui/ProductImage";
import { formatNaira } from "@/utils/money";
import type { Product } from "@/types/product";

type Props = {
  product: Product;
  index?: number;
  priority?: boolean;
  /** The soft fade-in on load. Pages that animate their own cards turn it off. */
  fade?: boolean;
};

export default function ProductCard({
  product,
  index = 0,
  priority = false,
  fade = true,
}: Props) {
  const href = `/shop/${product.slug}`;

  return (
    <article
      className={`${fade ? "fade-up " : ""}group flex h-full flex-col`}
      style={fade ? { animationDelay: `${index * 80}ms` } : undefined}
    >
      <Link
        href={href}
        data-card-media
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-[4/5] overflow-hidden bg-plum"
      >
        {/* The image is the poster. Live 3D fades over it where supported. */}
        <ProductImage
          src={product.images.front}
          alt=""
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          priority={priority}
        />
        <CardBottle slug={product.slug} />
      </Link>
      <div data-card-info className="mt-4 flex flex-1 flex-col">
        <p className="text-xs uppercase tracking-[0.2em] text-noir/70">
          {product.category}
        </p>
        <h3 className="mt-1 text-xl">
          <Link href={href} className="hover:text-wine">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-noir/70">{product.size}</p>
        <p className="mt-2 font-medium">{formatNaira(product.price)}</p>
        <div className="mt-auto pt-4">
          <AddToCartButton product={product} className="w-full" />
        </div>
      </div>
    </article>
  );
}
