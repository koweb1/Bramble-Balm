import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FiPlus } from "react-icons/fi";
import ProductGallery from "@/components/sections/ProductGallery";
import ProductPurchase from "@/components/sections/ProductPurchase";
import ProductCard from "@/components/ui/ProductCard";
import { getActiveProducts, getProductBySlug } from "@/services/products";
import { formatNaira } from "@/utils/money";
import { getRelatedProducts } from "@/utils/products";

type Props = { params: Promise<{ slug: string }> };

// Required with cacheComponents: tells Next which product pages to build.
export async function generateStaticParams() {
  const products = await getActiveProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) return { title: "Product not found" };

  return {
    title: product.name,
    description: product.shortDescription,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const [product, allProducts] = await Promise.all([
    getProductBySlug(slug),
    getActiveProducts(),
  ]);

  if (!product) notFound();

  const related = getRelatedProducts(allProducts, product);

  const sections = [
    {
      title: "Ingredients",
      content: <p>{product.ingredients.join(", ")}.</p>,
    },
    {
      title: "How to use",
      content: <p>{product.directions}</p>,
    },
    {
      title: "Details",
      content: (
        <>
          <p>{product.longDescription}</p>
          <p className="mt-3">Size: {product.size}</p>
          <p className="mt-3 text-noir/70">
            Concept project: this product is fictional.
          </p>
        </>
      ),
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.longDescription,
    brand: { "@type": "Brand", name: "Bramble & Balm" },
    offers: {
      "@type": "Offer",
      priceCurrency: "NGN",
      price: product.price / 100,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-5 pb-28 pt-8 md:px-8 md:pb-20 md:pt-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="grid gap-10 md:grid-cols-2 md:gap-16">
        <ProductGallery
          slug={product.slug}
          name={product.name}
          images={product.images}
        />

        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-noir/70">
            {product.category}
          </p>
          <h1 className="mt-2 text-4xl md:text-5xl">{product.name}</h1>
          <p className="mt-3 text-2xl">{formatNaira(product.price)}</p>
          <p className="mt-5 leading-relaxed text-noir/80">
            {product.shortDescription}
          </p>

          <ProductPurchase product={product} />

          <div className="mt-10 border-t border-noir/15">
            {sections.map((section) => (
              <details
                key={section.title}
                open={section.title === "Ingredients"}
                className="group border-b border-noir/15"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between py-5 font-display text-lg [&::-webkit-details-marker]:hidden">
                  {section.title}
                  <FiPlus
                    aria-hidden="true"
                    className="transition-transform duration-500 ease-luxe group-open:rotate-45"
                  />
                </summary>
                <div className="pb-6 text-sm leading-relaxed text-noir/80">
                  {section.content}
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section
          aria-labelledby="related-heading"
          className="mt-20 border-t border-noir/15 pt-12"
        >
          <h2 id="related-heading" className="text-3xl">
            You may also like
          </h2>
          <ul className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item, index) => (
              <li key={item.id}>
                <ProductCard product={item} index={index} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
