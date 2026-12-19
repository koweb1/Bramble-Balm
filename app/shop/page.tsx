import type { Metadata } from "next";
import BottleHost from "@/components/sections/BottleHost";
import ShopBrowser from "@/components/sections/ShopBrowser";
import { getActiveProducts } from "@/services/products";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Browse the Bramble & Balm collection: cleanser, toner, serum, face oil, moisturiser and sunscreen. A concept skincare line priced in naira.",
};

export default async function ShopPage() {
  const products = await getActiveProducts();

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-8 md:py-16">
      <header className="mb-10 max-w-2xl">
        <h1 className="fade-up text-4xl md:text-5xl">The collection</h1>
        <p
          className="fade-up mt-4 text-noir/80"
          style={{ animationDelay: "120ms" }}
        >
          Six bottles for a simple routine. A concept project: all products,
          prices and ingredients are fictional.
        </p>
      </header>
      <BottleHost>
        <ShopBrowser products={products} />
      </BottleHost>
    </div>
  );
}
