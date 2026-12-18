"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { useBottleFocus } from "@/components/sections/BottleHost";
import ProductCard from "@/components/ui/ProductCard";
import { useDesk } from "@/hooks/useDesk";
import { DESK_QUERY } from "@/utils/layout";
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

// Wide screens read the full line. Phones stop at the routine, because the closing
// words of the story above already say "six bottles, one calm routine".
const FULL_WORDS =
  "Cleanse, tone, treat, nourish, moisturise, protect. Six bottles, one calm ritual.".split(
    " ",
  );
const COMPACT_WORDS =
  "Cleanse, tone, treat, nourish, moisturise and protect.".split(" ");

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

function Words({ words, accentFrom }: { words: string[]; accentFrom: number }) {
  return (
    <>
      {words.map((word, index) => (
        <span key={index}>
          <span
            data-word
            className={`inline-block ${index >= accentFrom ? "italic text-wine" : ""}`}
          >
            {word}
          </span>{" "}
        </span>
      ))}
    </>
  );
}

export default function HomeLineup({ products }: { products: Product[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const shelfRef = useRef<HTMLUListElement>(null);
  const desk = useDesk();
  const setFocus = useBottleFocus();
  const ordered = inRoutineOrder(products);
  const total = String(ordered.length).padStart(2, "0");

  /* ---------- Scroll animation ---------- */

  useGSAP(
    () => {
      const root = sectionRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add(
        {
          reduce: "(prefers-reduced-motion: reduce)",
          desk: DESK_QUERY,
          wide: "(min-width: 1024px)",
        },
        (context) => {
          const {
            reduce,
            desk: isDesk,
            wide,
          } = context.conditions as {
            reduce: boolean;
            desk: boolean;
            wide: boolean;
          };

          // Reduced motion: everything stays still and fully visible.
          if (reduce) return;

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
            const words = Array.from(
              headline.querySelectorAll<HTMLElement>("[data-word]"),
            ).filter((word) => word.offsetParent !== null);

            gsap.fromTo(
              words,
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

          const cards = gsap.utils.toArray<HTMLElement>("[data-card]", root);

          if (isDesk) {
            // Wide screens: each card rises into place. Columns rise from different
            // depths, so a row arrives in a stagger, and the middle column drifts.
            const columns = wide ? 3 : 2;
            const parallax: Record<number, [number, number]> = wide
              ? { 0: [0, -4], 1: [7, -8], 2: [0, -4] }
              : { 0: [0, -3], 1: [5, -6] };

            cards.forEach((card, index) => {
              const column = index % columns;
              const shell = card.querySelector<HTMLElement>("[data-parallax]");
              const inner =
                card.querySelector<HTMLElement>("[data-card-inner]");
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

              const rise = 90 + column * 60;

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
          } else {
            // Phones: the shelf slides in once, card after card. Nothing is tied to
            // the scroll here, because the shelf has its own sideways scrolling.
            const shelf = root.querySelector("[data-shelf]");

            if (shelf) {
              gsap.fromTo(
                root.querySelectorAll("[data-parallax]"),
                { x: 48, opacity: 0 },
                {
                  x: 0,
                  opacity: 1,
                  duration: 1,
                  stagger: 0.09,
                  ease: "power3.out",
                  scrollTrigger: {
                    trigger: shelf,
                    start: "top 88%",
                    once: true,
                  },
                },
              );
            }
          }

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

  /* ---------- The swipe shelf (phones and tablets held upright) ---------- */

  useEffect(() => {
    if (desk) return;

    const shelf = shelfRef.current;
    if (!shelf) return;

    const cards = Array.from(
      shelf.querySelectorAll<HTMLElement>("[data-card]"),
    );
    const inners = cards.map((card) =>
      card.querySelector<HTMLElement>("[data-card-inner]"),
    );
    const controls = shelf.parentElement;
    const counter =
      controls?.querySelector<HTMLElement>("[data-shelf-count]") ?? null;
    const name =
      controls?.querySelector<HTMLElement>("[data-shelf-name]") ?? null;
    const bar =
      controls?.querySelector<HTMLElement>("[data-shelf-bar]") ?? null;
    const hint =
      controls?.querySelector<HTMLElement>("[data-shelf-hint]") ?? null;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let active = -1;
    let frame = 0;
    let idle = 0;
    let nearScreen = false;

    // Tell the 3D host which card is in the middle, once the shelf has stopped moving.
    const publish = () => {
      const slug = cards[active]?.dataset.slug;
      if (slug && nearScreen) setFocus(slug);
    };

    const update = () => {
      frame = 0;

      const center = shelf.scrollLeft + shelf.clientWidth / 2;
      let best = 0;
      let bestDistance = Infinity;

      cards.forEach((card, index) => {
        const middle = card.offsetLeft + card.offsetWidth / 2;
        const distance = Math.abs(middle - center);

        if (distance < bestDistance) {
          best = index;
          bestDistance = distance;
        }

        // The card in the middle is full size and bright. Its neighbours step back.
        const inner = inners[index];

        if (inner && !reduce) {
          const closeness = Math.max(
            0,
            1 - distance / (card.offsetWidth * 0.9),
          );
          inner.style.transform = `scale(${(0.93 + 0.07 * closeness).toFixed(3)})`;
          inner.style.opacity = (0.5 + 0.5 * closeness).toFixed(3);
        }
      });

      const maxScroll = shelf.scrollWidth - shelf.clientWidth;
      const ratio = maxScroll > 0 ? shelf.scrollLeft / maxScroll : 0;
      const minimum = 1 / cards.length;

      if (bar)
        bar.style.transform = `scaleX(${(minimum + ratio * (1 - minimum)).toFixed(3)})`;

      if (best !== active) {
        active = best;

        if (counter) counter.textContent = String(best + 1).padStart(2, "0");
        if (name) name.textContent = cards[best].dataset.step ?? "";
      }
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
      if (hint) hint.style.opacity = "0";

      window.clearTimeout(idle);
      idle = window.setTimeout(publish, 140);
    };

    // The 3D bottle is only started when the shelf is close to the screen.
    const observer = new IntersectionObserver(
      ([entry]) => {
        nearScreen = entry.isIntersecting;
        if (nearScreen) publish();
      },
      { rootMargin: "400px 0px" },
    );

    shelf.addEventListener("scroll", onScroll, { passive: true });
    observer.observe(shelf);
    update();

    return () => {
      shelf.removeEventListener("scroll", onScroll);
      observer.disconnect();
      window.clearTimeout(idle);
      if (frame) cancelAnimationFrame(frame);

      inners.forEach((inner) => {
        if (inner) {
          inner.style.transform = "";
          inner.style.opacity = "";
        }
      });
    };
  }, [desk, setFocus]);

  return (
    <section
      ref={sectionRef}
      id="collection"
      aria-labelledby="lineup-heading"
      className="relative overflow-hidden bg-ivory px-5 pb-24 pt-14 md:px-8 desk:pb-36 desk:pt-36"
    >
      <span
        data-ghost
        aria-hidden="true"
        className="pointer-events-none absolute right-[-4%] top-[1%] select-none font-display text-[44vw] italic leading-none text-noir/[0.028] desk:right-[3%] desk:top-[2%] desk:text-[24vw] desk:text-noir/[0.035]"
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
            <span className="desk:hidden">
              <Words
                words={COMPACT_WORDS}
                accentFrom={COMPACT_WORDS.length - 1}
              />
            </span>
            <span className="hidden desk:inline">
              <Words words={FULL_WORDS} accentFrom={FULL_WORDS.length - 2} />
            </span>
          </h2>
        </div>

        {/* Ingredient band: slides sideways as you scroll */}
        <div
          data-band
          aria-hidden="true"
          className="relative mt-12 overflow-hidden border-y border-noir/10 py-4 md:mt-24 md:py-5"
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

        <div className="mt-12 desk:mt-24">
          <ul
            ref={shelfRef}
            data-shelf
            tabIndex={0}
            aria-label="The collection. Swipe sideways to browse."
            className="relative -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] [scroll-padding-inline:1.25rem] [&::-webkit-scrollbar]:hidden md:-mx-8 md:px-8 md:[scroll-padding-inline:2rem] desk:mx-0 desk:grid desk:snap-none desk:grid-cols-2 desk:gap-x-8 desk:gap-y-20 desk:overflow-visible desk:px-0 desk:pb-0 wide:grid-cols-3"
          >
            {ordered.map((product, index) => (
              <li
                key={product.id}
                data-card
                data-slug={product.slug}
                data-step={stepFor(product)}
                className="w-[78vw] max-w-[22rem] shrink-0 snap-center sm:w-[46vw] desk:w-auto desk:max-w-none desk:snap-align-none"
              >
                <div data-parallax>
                  <div data-card-inner className="origin-center">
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

          {/* Shelf counter, progress and hint: phones and upright tablets only */}
          <div
            data-shelf-controls
            className="mt-5 flex items-center gap-4 text-[11px] uppercase tracking-[0.3em] text-noir/70 desk:hidden"
          >
            <span>
              <span data-shelf-count className="text-wine">
                01
              </span>{" "}
              / {total}
            </span>
            <span className="relative h-px flex-1 bg-noir/20">
              <span
                data-shelf-bar
                className="absolute inset-0 origin-left bg-wine"
                style={{ transform: `scaleX(${1 / ordered.length})` }}
              />
            </span>
            <span data-shelf-name className="min-w-[5.5rem] text-right">
              {ordered[0] ? stepFor(ordered[0]) : ""}
            </span>
          </div>
          <p
            data-shelf-hint
            aria-hidden="true"
            className="mt-3 text-center text-[10px] uppercase tracking-[0.34em] text-noir/50 transition-opacity duration-700 desk:hidden"
          >
            Swipe to browse
          </p>
        </div>

        <div
          data-cta
          className="mt-20 flex flex-col items-center text-center md:mt-24 desk:mt-32"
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
