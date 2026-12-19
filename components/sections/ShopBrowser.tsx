"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useMemo, useRef, useState } from "react";
import { FiSearch } from "react-icons/fi";
import { useBottleFocus } from "@/components/sections/BottleHost";
import ProductCard from "@/components/ui/ProductCard";
import Select from "@/components/ui/Select";
import { useDesk } from "@/hooks/useDesk";
import {
  filterProducts,
  getCategories,
  sortOptions,
  sortProducts,
} from "@/utils/products";
import type { SortOption } from "@/utils/products";
import type { Product } from "@/types/product";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function ShopBrowser({ products }: { products: Product[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState<SortOption>("featured");

  const gridRef = useRef<HTMLUListElement>(null);
  const desk = useDesk();
  const setFocus = useBottleFocus();

  const categories = useMemo(
    () => ["All", ...getCategories(products)],
    [products],
  );

  const visible = useMemo(
    () => sortProducts(filterProducts(products, query, category), sort),
    [products, query, category, sort],
  );

  // Changes whenever the cards on screen change, so their animation runs again.
  const visibleKey = visible.map((product) => product.id).join(",");
  const count = `${visible.length} ${visible.length === 1 ? "product" : "products"}`;

  function clearFilters() {
    setQuery("");
    setCategory("All");
  }

  /* ---------- Scroll animation ---------- */

  // Each card rises into place as it reaches the screen. The poster eases in and
  // the text fades up a moment later. Columns start a beat apart, so a row arrives in a stagger.
  useGSAP(
    () => {
      const root = gridRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          reduce: "(prefers-reduced-motion: reduce)",
          wide: "(min-width: 1024px)",
          mid: "(min-width: 640px) and (max-width: 1023px)",
        },
        (context) => {
          const { reduce, wide, mid } = context.conditions as {
            reduce: boolean;
            wide: boolean;
            mid: boolean;
          };

          // Reduced motion: everything stays still and fully visible.
          if (reduce) return;

          const columns = wide ? 3 : mid ? 2 : 1;

          gsap.utils
            .toArray<HTMLElement>("[data-shop-item]", root)
            .forEach((item, index) => {
              const media =
                item.querySelector<HTMLElement>("[data-card-media]");
              const info = item.querySelector<HTMLElement>("[data-card-info]");
              const poster = media?.querySelector<HTMLElement>("img");

              if (!media || !info) return;

              const tl = gsap.timeline({
                delay: (index % columns) * 0.1,
                scrollTrigger: { trigger: item, start: "top 90%", once: true },
              });

              tl.fromTo(
                media,
                { y: 48 },
                { y: 0, duration: 1.1, ease: "power3.out" },
                0,
              );

              if (poster) {
                tl.fromTo(
                  poster,
                  { scale: 1.14 },
                  { scale: 1, duration: 1.6, ease: "power3.out" },
                  0,
                );
              }

              tl.fromTo(
                info,
                { y: 26, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.9, ease: "power2.out" },
                0.2,
              );
            });
        },
      );

      return () => mm.revert();
    },
    { scope: gridRef, dependencies: [visibleKey], revertOnUpdate: true },
  );

  /* ---------- Live 3D on phones: the card nearest the middle of the screen ---------- */

  useEffect(() => {
    if (desk) return;

    const root = gridRef.current;
    if (!root) return;

    let idle = 0;

    const pick = () => {
      const middle = window.innerHeight / 2;
      let best: string | null = null;
      let bestDistance = Infinity;

      root.querySelectorAll<HTMLElement>("[data-shop-item]").forEach((item) => {
        const media = item.querySelector<HTMLElement>("[data-card-media]");
        if (!media) return;

        const rect = media.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;

        const distance = Math.abs(rect.top + rect.height / 2 - middle);

        if (distance < bestDistance) {
          bestDistance = distance;
          best = item.dataset.slug ?? null;
        }
      });

      if (best) setFocus(best);
    };

    // Wait until the scrolling has stopped, so the bottle does not change mid-swipe.
    const onScroll = () => {
      window.clearTimeout(idle);
      idle = window.setTimeout(pick, 160);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    idle = window.setTimeout(pick, 500);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(idle);
    };
  }, [desk, setFocus, visibleKey]);

  return (
    <section aria-label="Browse products">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-5 border-b border-noir/15 pb-6 lg:flex-nowrap lg:gap-6 lg:pb-8">
        <div className="relative order-1 w-full lg:order-none lg:max-w-sm">
          <label htmlFor="shop-search" className="sr-only">
            Search products
          </label>
          <FiSearch
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-noir/60"
          />
          <input
            id="shop-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products or ingredients"
            className="h-12 w-full rounded-full border border-noir/30 bg-transparent pl-11 pr-4 text-sm placeholder:text-noir/60"
          />
        </div>

        {/* On phones the categories are one row you can swipe. On large screens they wrap. */}
        <div
          role="group"
          aria-label="Filter by category"
          className="order-2 -mx-5 flex w-[calc(100%+2.5rem)] gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:-mx-8 md:w-[calc(100%+4rem)] md:px-8 lg:order-none lg:mx-0 lg:w-auto lg:flex-wrap lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden"
        >
          {categories.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={category === name}
              onClick={() => setCategory(name)}
              className={`h-11 shrink-0 whitespace-nowrap rounded-full border px-5 text-sm transition-colors duration-500 ease-luxe ${
                category === name
                  ? "border-noir bg-noir text-ivory"
                  : "border-noir/30 hover:border-noir"
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        <p className="order-3 text-sm text-noir/70 lg:hidden" role="status">
          {count}
        </p>

        <div className="order-4 flex items-center gap-3 lg:order-none">
          <label htmlFor="shop-sort" className="text-sm">
            Sort by
          </label>
          <Select
            id="shop-sort"
            label="Sort by"
            variant="pill"
            value={sort}
            onChange={(next) => setSort(next as SortOption)}
            options={sortOptions}
          />
        </div>
      </div>

      <p className="mt-6 hidden text-sm text-noir/70 lg:block" role="status">
        {count}
      </p>

      {visible.length > 0 ? (
        <ul
          ref={gridRef}
          className="mt-8 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:mt-6 lg:grid-cols-3 lg:gap-y-12"
        >
          {visible.map((product, index) => (
            <li key={product.id} data-shop-item data-slug={product.slug}>
              <ProductCard
                product={product}
                index={index}
                priority={index < 3}
                fade={false}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="py-20 text-center">
          <p className="font-display text-2xl">No products match your search</p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 min-h-11 text-sm underline underline-offset-4 hover:text-wine"
          >
            Clear search and filters
          </button>
        </div>
      )}
    </section>
  );
}
