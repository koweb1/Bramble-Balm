"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useRef } from "react";
import ProductCard from "@/components/ui/ProductCard";
import type { Product } from "@/types/product";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// The line-up follows the order of a routine, so the hero serum settles into its place.
const ROUTINE = [
  { slug: "gentle-gel-cleanser", step: "Cleanse" },
  { slug: "hydrating-toner", step: "Tone" },
  { slug: "blackberry-dew-serum", step: "Treat" },
  { slug: "glow-face-oil", step: "Nourish" },
  { slug: "daily-moisturiser", step: "Moisturise" },
  { slug: "daily-sunscreen", step: "Protect" },
];

const INGREDIENTS = [
  "Blackberry extract",
  "Hyaluronic acid",
  "Niacinamide",
  "Rosehip oil",
  "Squalane",
  "Ceramides",
  "Shea butter",
  "Rose water",
  "Oat extract",
];

const HEADLINE =
  "Cleanse, tone, treat, nourish, moisturise, protect. Six bottles, one calm ritual.".split(
    " ",
  );

function inRoutineOrder(products: Product[]): Product[] {
  const position = (slug: string) => {
    const index = ROUTINE.findIndex((entry) => entry.slug === slug);
    return index === -1 ? ROUTINE.length : index;
  };

  return [...products].sort((a, b) => position(a.slug) - position(b.slug));
}

function stepFor(product: Product): string {
  return (
    ROUTINE.find((entry) => entry.slug === product.slug)?.step ??
    product.category
  );
}

export default function HomeLineup({ products }: { products: Product[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const ordered = inRoutineOrder(products);

  useGSAP(
    () => {
      const root = sectionRef.current;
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

          // The eyebrow arrives first.
          gsap.fromTo(
            root.querySelectorAll("[data-intro-fade]"),
            { opacity: 0, y: 14 },
            {
              opacity: 1,
              y: 0,
              duration: 1,
              stagger: 0.12,
              ease: "power2.out",
              scrollTrigger: { trigger: root, start: "top 78%", once: true },
            },
          );

          // The headline reads itself as you scroll: each word darkens in turn.
          const headline = root.querySelector("[data-headline]");

          if (headline) {
            gsap.fromTo(
              headline.querySelectorAll("[data-word]"),
              { opacity: 0.16 },
              {
                opacity: 1,
                ease: "none",
                stagger: 0.08,
                scrollTrigger: {
                  trigger: headline,
                  start: "top 82%",
                  end: "bottom 48%",
                  scrub: true,
                },
              },
            );
          }

          // The ghost numeral drifts slowly behind everything.
          const ghost = root.querySelector("[data-ghost]");

          if (ghost) {
            gsap.fromTo(
              ghost,
              { yPercent: -10 },
              {
                yPercent: 25,
                ease: "none",
                scrollTrigger: {
                  trigger: root,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          }

          // The ingredient band slides sideways as you scroll past it.
          const band = root.querySelector("[data-band]");
          const marquee = root.querySelector("[data-marquee]");

          if (band && marquee) {
            gsap.fromTo(
              marquee,
              { xPercent: 0 },
              {
                xPercent: -50,
                ease: "none",
                scrollTrigger: {
                  trigger: band,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          }

          // Each card rises into place. Columns rise from different depths, so a row
          // arrives in a stagger. On larger screens the middle column also drifts.
          const parallax: Record<number, [number, number]> = wide
            ? { 0: [0, -4], 1: [7, -8], 2: [0, -4] }
            : mid
              ? { 0: [0, -3], 1: [5, -6] }
              : {};

          const cards = gsap.utils.toArray<HTMLElement>("[data-card]", root);

          cards.forEach((card, index) => {
            const column = index % columns;
            const shell = card.querySelector<HTMLElement>("[data-parallax]");
            const inner = card.querySelector<HTMLElement>("[data-card-inner]");
            const line = card.querySelector<HTMLElement>("[data-line]");

            if (!shell || !inner || !line) return;

            const range = parallax[column];

            if (range) {
              gsap.fromTo(
                shell,
                { yPercent: range[0] },
                {
                  yPercent: range[1],
                  ease: "none",
                  scrollTrigger: {
                    trigger: card,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true,
                  },
                },
              );
            }

            const rise = (columns === 1 ? 70 : 90) + column * 60;

            gsap
              .timeline({
                scrollTrigger: {
                  trigger: card,
                  start: "top bottom",
                  end: "top 52%",
                  scrub: 0.7,
                },
              })
              .fromTo(
                inner,
                { y: rise },
                { y: 0, duration: 1, ease: "power2.out" },
                0,
              )
              .fromTo(
                inner,
                { opacity: 0 },
                { opacity: 1, duration: 0.35, ease: "none" },
                0,
              )
              .fromTo(
                line,
                { scaleX: 0 },
                { scaleX: 1, duration: 0.8, ease: "power2.out" },
                0.15,
              );
          });

          // The closing invitation.
          const cta = root.querySelector("[data-cta]");

          if (cta) {
            gsap.fromTo(
              cta,
              { opacity: 0, y: 30 },
              {
                opacity: 1,
                y: 0,
                duration: 1.1,
                ease: "power2.out",
                scrollTrigger: { trigger: cta, start: "top 90%", once: true },
              },
            );
          }
        },
      );

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="collection"
      aria-labelledby="lineup-heading"
      className="relative overflow-hidden bg-ivory px-5 pb-28 pt-24 md:px-8 md:pb-36 md:pt-36"
    >
      <span
        data-ghost
        aria-hidden="true"
        className="pointer-events-none absolute right-[3%] top-[2%] select-none font-display text-[34vw] italic leading-none text-noir/[0.035] md:text-[24vw]"
      >
        06
      </span>

      <div className="relative mx-auto max-w-7xl">
        <div className="max-w-4xl">
          <p
            data-intro-fade
            className="flex items-center gap-4 text-[11px] uppercase tracking-[0.34em] text-wine"
          >
            <span aria-hidden="true" className="h-px w-10 bg-wine/60" />
            The routine
          </p>

          <h2
            id="lineup-heading"
            data-headline
            className="mt-6 text-[clamp(2.1rem,5.4vw,4.8rem)] leading-[1.06]"
          >
            {HEADLINE.map((word, index) => (
              <span key={index}>
                <span
                  data-word
                  className={`inline-block ${
                    index >= HEADLINE.length - 2 ? "italic text-wine" : ""
                  }`}
                >
                  {word}
                </span>{" "}
              </span>
            ))}
          </h2>
        </div>

        {/* Ingredient band: slides sideways as you scroll */}
        <div
          data-band
          aria-hidden="true"
          className="relative mt-16 overflow-hidden border-y border-noir/10 py-5 md:mt-24"
        >
          <div
            data-marquee
            className="flex w-max items-center gap-12 whitespace-nowrap font-display text-[clamp(2.2rem,6vw,5rem)] italic leading-none text-noir/[0.14]"
          >
            {[...INGREDIENTS, ...INGREDIENTS].map((item, index) => (
              <span key={index} className="flex items-center gap-12">
                {item}
                <span className="block h-2 w-2 rotate-45 bg-wine/40" />
              </span>
            ))}
          </div>
        </div>

        <ul className="mt-16 grid gap-x-8 gap-y-20 sm:grid-cols-2 lg:grid-cols-3 md:mt-24">
          {ordered.map((product, index) => (
            <li key={product.id} data-card>
              <div data-parallax>
                <div data-card-inner>
                  <div className="mb-4 flex items-center gap-4 text-[11px] uppercase tracking-[0.3em] text-noir/70">
                    <span className="text-wine">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span
                      data-line
                      className="h-px flex-1 origin-left bg-noir/25"
                    />
                    <span>{stepFor(product)}</span>
                  </div>
                  <ProductCard product={product} index={index} />
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div
          data-cta
          className="mt-24 flex flex-col items-center text-center md:mt-32"
        >
          <p className="font-display text-[clamp(1.6rem,3.4vw,2.8rem)] leading-tight">
            Take your time. <em className="text-wine">The shelf is yours.</em>
          </p>
          <Link
            href="/shop"
            className="group mt-8 inline-flex min-h-11 items-center gap-5 border-b border-noir/40 pb-2 text-[11px] uppercase tracking-[0.32em] transition-colors duration-500 ease-luxe hover:border-noir"
          >
            View the full shop
            <span
              aria-hidden="true"
              className="transition-transform duration-500 ease-luxe group-hover:translate-x-1"
            >
              &rarr;
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
