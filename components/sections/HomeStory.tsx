"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import Bramble from "@/components/ui/Bramble";
import StaticBottle from "@/components/ui/StaticBottle";
import { useDesk } from "@/hooks/useDesk";
import { useDeviceInfo } from "@/hooks/useDeviceInfo";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import { createRig } from "@/utils/story-rig";
import {
  buildStoryTimeline,
  createLeaderUpdater,
  createWashUpdater,
} from "@/utils/story-timeline";
import type { StoryLayout, StoryMode } from "@/utils/story-timeline";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// The 3D scene loads after the page, so the page is usable straight away.
const SerumStage = dynamic(() => import("@/components/sections/SerumStage"), {
  ssr: false,
});

const STAGE_BACKGROUND =
  "radial-gradient(circle at 50% var(--glow-y), rgba(201,169,106,0.10), transparent 38%), radial-gradient(ellipse at 50% var(--bg-y), #4a1942 0%, #260d24 40%, #1c0b19 72%)";

const VIGNETTE =
  "radial-gradient(ellipse at center, transparent 52%, rgba(10,3,9,0.6) 100%)";

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.5 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

// The words live in a frame that is exactly as tall as the screen when the browser
// toolbar is showing. That keeps them clear of the toolbar on phones. On wide screens
// the frame fills the whole stage.
const FRAME =
  "pointer-events-none absolute left-0 right-0 top-0 z-30 h-[calc(100svh-var(--header-h))] desk:inset-0 desk:h-auto";

// Scene text sits at the bottom on phones, and is centred vertically on one side
// on wide screens. No two classes at the same breakpoint set the same property.
const hidden = "pointer-events-none invisible absolute z-30 opacity-0";
const bottomText = "left-0 right-0 bottom-0 px-6 pb-9 text-center";

const leftText = `${hidden} ${bottomText} desk:right-auto desk:top-0 desk:flex desk:w-[36%] desk:items-center desk:pl-[8%] desk:pr-0 desk:pb-0 desk:text-left`;
const rightText = `${hidden} ${bottomText} desk:left-[64%] desk:top-0 desk:flex desk:items-center desk:pl-0 desk:pr-[6%] desk:pb-0 desk:text-left`;

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center justify-center gap-4 text-[10px] uppercase tracking-[0.3em] text-gold desk:justify-start desk:text-[11px] desk:tracking-[0.34em]">
      <span
        aria-hidden="true"
        className="hidden h-px w-10 bg-gold/70 desk:block"
      />
      {children}
    </p>
  );
}

function Caption({
  eyebrow,
  children,
}: {
  eyebrow: string;
  children: ReactNode;
}) {
  return (
    <div>
      <Eyebrow>{eyebrow}</Eyebrow>
      <p className="mt-3 font-display text-[clamp(1.3rem,5.2vw,1.9rem)] leading-snug desk:mt-4 desk:text-[clamp(1.25rem,2.1vw,1.8rem)]">
        {children}
      </p>
    </div>
  );
}

type CalloutProps = {
  name: string;
  index: number;
  side: "left" | "right";
  step: string;
  title: string;
  children: ReactNode;
};

// An ingredient pinned to the bottle. On wide screens a thin gold line runs from
// the text to the bottle. On phones a short line runs to a small name tag instead.
function Callout({ name, index, side, step, title, children }: CalloutProps) {
  const placement =
    side === "left"
      ? "desk:right-auto desk:w-[34%] desk:pl-[8%] desk:pr-0 desk:text-left"
      : "desk:left-[68%] desk:pl-0 desk:pr-[6%] desk:text-left";

  return (
    <div
      data-scene={name}
      className="pointer-events-none invisible absolute inset-0 z-30 opacity-0"
    >
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full overflow-visible"
      >
        <line
          data-leader-line={index}
          stroke="#c9a96a"
          strokeOpacity="0.7"
          strokeWidth="1"
        />
        <circle data-leader-dot={index} r="3.5" fill="#c9a96a" />
        <circle
          data-leader-halo={index}
          r="10"
          fill="none"
          stroke="#c9a96a"
          strokeOpacity="0.35"
        />
      </svg>

      <div
        data-leader-tag={index}
        aria-hidden="true"
        className="absolute left-0 top-0 w-[6.5rem] text-[10px] uppercase leading-snug tracking-[0.2em] text-gold desk:hidden"
      >
        {title}
      </div>

      <div
        data-leader-text={index}
        className={`absolute left-0 right-0 bottom-0 px-6 pb-9 text-center desk:top-1/2 desk:bottom-auto desk:-translate-y-1/2 desk:pb-0 ${placement}`}
      >
        <Eyebrow>
          <span>
            {step}
            <span className="hidden desk:inline"> · {title}</span>
          </span>
        </Eyebrow>
        <p className="mt-3 font-display text-[clamp(1.2rem,4.8vw,1.7rem)] leading-snug desk:mt-4 desk:text-[clamp(1.2rem,2vw,1.7rem)]">
          {children}
        </p>
      </div>
    </div>
  );
}

// One line of a headline. The line slides up from behind a mask.
function Line({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className="block overflow-hidden pb-[0.12em]">
      <span className={`line-inner block ${className}`}>{children}</span>
    </span>
  );
}

export default function HomeStory({ price }: { price?: string }) {
  const device = useDeviceInfo();
  const desk = useDesk();
  const [rig] = useState(createRig);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<gsap.core.Timeline | null>(null);

  const [canvasReady, setCanvasReady] = useState(false);
  const [inView, setInView] = useState(true);
  const [timedOut, setTimedOut] = useState(false);

  const layout: StoryLayout = desk ? "desk" : "compact";
  const showCanvas = device.ready && device.webgl && !device.reducedMotion;
  const mode: StoryMode | null = !device.ready
    ? null
    : showCanvas
      ? "full"
      : "simple";
  const introReady =
    mode !== null && (mode === "simple" || canvasReady || timedOut);
  // The flat poster only shows when 3D cannot run, so you never see two bottles.
  const showPoster =
    device.ready && (!showCanvas || (timedOut && !canvasReady));

  // Wheel smoothing is for mice. Touch screens keep their own native scrolling.
  useSmoothScroll(device.ready && !device.reducedMotion && desk);

  // Pause the 3D scene whenever the story is off screen.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
    });

    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // Do not wait forever for the 3D scene before starting the intro.
  useEffect(() => {
    const timer = window.setTimeout(() => setTimedOut(true), 2500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (canvasReady) ScrollTrigger.refresh();
  }, [canvasReady]);

  // The one scroll timeline for camera, bottle, text and the wash.
  useGSAP(
    () => {
      const root = sectionRef.current;
      const stage = stageRef.current;

      if (!root || !stage || !mode) return;

      buildStoryTimeline(root, rig, mode, layout);

      if (mode !== "full") return;

      const wash = root.querySelector<HTMLElement>("[data-wash]");
      const updateLeaders = createLeaderUpdater(
        stage,
        rig,
        layout === "compact",
      );
      const updateWash = wash ? createWashUpdater(stage, wash, rig) : null;

      gsap.ticker.add(updateLeaders);
      if (updateWash) gsap.ticker.add(updateWash);

      return () => {
        gsap.ticker.remove(updateLeaders);
        if (updateWash) gsap.ticker.remove(updateWash);
      };
    },
    { scope: sectionRef, dependencies: [mode, layout], revertOnUpdate: true },
  );

  // Scene 0: the opening (about 2 seconds, skippable), then the headline reveals line by line.
  useGSAP(
    () => {
      const root = sectionRef.current;

      if (!root || !introReady || !mode) return;

      const hero = root.querySelector<HTMLElement>(".hero-inner");
      const brand = root.querySelector<HTMLElement>("[data-brand]");
      const brandText = root.querySelector<HTMLElement>("[data-brand-text]");
      const rule = root.querySelector<HTMLElement>("[data-brand-rule]");
      const skip = root.querySelector<HTMLElement>("[data-skip-intro]");
      const lines = root.querySelectorAll<HTMLElement>(".line-inner");
      const fades = root.querySelectorAll<HTMLElement>("[data-hero-fade]");

      if (!hero || !brand || !brandText || !rule || !skip) return;

      if (mode === "simple") {
        gsap.set(hero, { opacity: 1 });
        gsap.set(skip, { autoAlpha: 0 });
        return;
      }

      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        onComplete: () => {
          gsap.set(skip, { autoAlpha: 0 });
        },
      });

      tl.set(brand, { autoAlpha: 1 }, 0)
        .fromTo(
          brandText,
          { opacity: 0, letterSpacing: "0.7em" },
          {
            opacity: 1,
            letterSpacing: "0.4em",
            duration: 1.5,
            ease: "power3.out",
          },
          0.1,
        )
        .fromTo(
          rule,
          { scaleX: 0 },
          { scaleX: 1, duration: 1.2, ease: "power3.inOut" },
          0.3,
        )
        .to(rig, { sweep: 1, duration: 1.9, ease: "power1.inOut" }, 0.1)
        .to(
          brand,
          { autoAlpha: 0, y: -8, duration: 0.6, ease: "power2.in" },
          1.7,
        )
        .fromTo(hero, { opacity: 0 }, { opacity: 1, duration: 0.9 }, 1.8)
        .fromTo(
          lines,
          { yPercent: 115 },
          { yPercent: 0, duration: 1.2, stagger: 0.14, ease: "power3.out" },
          1.8,
        )
        .fromTo(
          fades,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.9, stagger: 0.12 },
          2.3,
        );

      introRef.current = tl;
    },
    { scope: sectionRef, dependencies: [introReady, mode] },
  );

  function skipIntro() {
    introRef.current?.progress(1);
  }

  return (
    <section
      ref={sectionRef}
      aria-label="Blackberry Dew Serum"
      className="relative h-[480svh] desk:h-[800svh]"
    >
      <div
        ref={stageRef}
        className="on-dark sticky top-[var(--header-h)] h-[calc(100lvh-var(--header-h))] overflow-hidden text-ivory [--bg-y:37%] [--glow-y:34%] desk:[--bg-y:45%] desk:[--glow-y:42%]"
        style={{ background: STAGE_BACKGROUND }}
      >
        {/* Bramble silhouettes behind the bottle */}
        <div
          data-bramble
          data-speed="-7"
          data-fade-out
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[-6%] z-[5] h-[36%] opacity-50"
        >
          <Bramble variant="ground" className="h-full w-full" />
        </div>
        <div
          data-bramble
          data-speed="9"
          data-fade-out
          aria-hidden="true"
          className="pointer-events-none absolute right-[-3%] top-[-4%] z-[5] hidden h-[62%] w-[34%] opacity-45 desk:block"
        >
          <Bramble variant="corner" className="h-full w-full" />
        </div>

        {/* Poster bottle: only when 3D cannot run */}
        {showPoster && (
          <div
            data-poster
            aria-hidden="true"
            className="absolute inset-0 z-[6] flex items-start justify-center pt-[8%] desk:items-center desk:pt-0"
          >
            <StaticBottle className="h-[50%] w-auto desk:h-[72%]" />
          </div>
        )}

        {/* 3D scene */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
        >
          <div
            className={`h-full w-full transition-opacity duration-1000 ${
              canvasReady ? "opacity-100" : "opacity-0"
            }`}
          >
            {showCanvas && (
              <SerumStage
                rig={rig}
                tier={device.tier}
                active={inView}
                onReady={() => setCanvasReady(true)}
              />
            )}
          </div>
        </div>

        {/* Keeps the words readable over the bottle and the glass on phones */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[15] h-[46%] bg-linear-to-t from-noir/85 via-noir/40 to-transparent desk:hidden" />

        {/* The ivory wash. It spreads from where the drop lands, as a layer above
            the 3D scene. With reduced motion it simply fades in. */}
        <div
          data-wash
          aria-hidden="true"
          className="pointer-events-none invisible absolute inset-0 z-20 bg-ivory"
        />

        {/* Skip links. On phones only "Skip intro" shows; the other stays for keyboards. */}
        <div
          data-controls
          className="absolute inset-x-0 top-0 z-40 flex items-center justify-end px-4 py-1 text-xs desk:justify-between desk:px-5 desk:py-3"
        >
          <a
            href="#collection"
            className="pointer-events-auto sr-only focus:not-sr-only desk:not-sr-only desk:inline-flex desk:min-h-9 desk:items-center text-ivory/80 underline underline-offset-4 hover:text-gold"
          >
            Skip to collection
          </a>
          <button
            type="button"
            data-skip-intro
            onClick={skipIntro}
            className="pointer-events-auto inline-flex min-h-11 items-center text-ivory/80 underline underline-offset-4 hover:text-gold desk:min-h-9"
          >
            Skip intro
          </button>
        </div>

        {/* All the words live in one frame */}
        <div className={FRAME}>
          {/* Scene 0: the brand name during the opening */}
          <div
            data-brand
            aria-hidden="true"
            className="pointer-events-none invisible absolute inset-x-0 bottom-0 z-[35] flex flex-col items-center justify-end pb-[24%] opacity-0 desk:inset-0 desk:justify-center desk:pb-0"
          >
            <p
              data-brand-text
              className="whitespace-nowrap font-display text-[clamp(1.2rem,5.4vw,2.8rem)] tracking-[0.4em] text-gold"
            >
              Bramble &amp; Balm
            </p>
            <span
              data-brand-rule
              className="mt-6 block h-px w-24 origin-center bg-gold/70"
            />
          </div>

          {/* Scene 1: arrival. On wide screens the words stand either side of the bottle.
              On phones they sit below it. */}
          <div data-scene="1" className="pointer-events-none absolute inset-0">
            <div className="hero-inner pointer-events-none absolute inset-0 opacity-0">
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center px-6 pb-8 text-center desk:contents">
                <p
                  data-hero-fade
                  className="flex items-center justify-center gap-4 text-[10px] uppercase tracking-[0.3em] text-gold desk:absolute desk:left-[4%] desk:top-[13.5%] desk:w-[38%] desk:justify-end desk:text-[11px] desk:tracking-[0.34em]"
                >
                  Blackberry Dew Serum
                  <span
                    aria-hidden="true"
                    className="hidden h-px w-10 bg-gold/70 desk:block"
                  />
                </p>

                <h1 className="mt-4 font-normal desk:mt-0 desk:text-[clamp(2.4rem,5.2vw,5.4rem)] desk:leading-[0.98] desk:tracking-[-0.015em]">
                  <span className="block text-[clamp(1.7rem,7.2vw,2.8rem)] leading-[1.06] tracking-[-0.01em] desk:hidden">
                    <Line>Midnight berry garden,</Line>
                    <Line className="italic text-gold">
                      lit by candlelight.
                    </Line>
                  </span>
                  <span className="hidden desk:block">
                    <span className="block desk:absolute desk:left-[4%] desk:top-[19%] desk:w-[38%] desk:text-right">
                      <Line>Midnight</Line>
                      <Line>berry</Line>
                    </span>{" "}
                    <span className="block desk:absolute desk:left-[58%] desk:top-[39%] desk:w-[38%] desk:text-left">
                      <Line>garden,</Line>
                      <Line className="italic text-gold">lit by</Line>
                      <Line className="italic text-gold">candlelight.</Line>
                    </span>
                  </span>
                </h1>

                <p
                  data-hero-fade
                  className="hidden text-sm leading-relaxed text-ivory/70 desk:absolute desk:bottom-[19%] desk:left-[6%] desk:block desk:w-[24%] desk:text-left"
                >
                  A silky serum with blackberry extract, hyaluronic acid and
                  niacinamide, in glass and gold.
                </p>

                <div
                  data-hero-fade
                  className="pointer-events-auto mt-6 w-full max-w-xs desk:absolute desk:bottom-[17%] desk:right-[6%] desk:mt-0 desk:w-[28%] desk:max-w-none"
                >
                  <Link
                    href="/shop/blackberry-dew-serum"
                    className="group flex min-h-11 items-center gap-5 py-3 text-[11px] uppercase tracking-[0.3em] text-gold"
                  >
                    <span>Shop the serum</span>
                    <span
                      aria-hidden="true"
                      className="h-px flex-1 bg-gold/40 transition-colors duration-700 ease-luxe group-hover:bg-gold"
                    />
                    {price && (
                      <span className="tracking-[0.18em] text-ivory/80">
                        {price}
                      </span>
                    )}
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Scene 2: the turn */}
          <div
            data-scene="2"
            className={`${hidden} ${bottomText} desk:left-[54%] desk:top-0 desk:flex desk:items-center desk:pl-0 desk:pr-[7%] desk:pb-0 desk:text-left`}
          >
            <div>
              <Eyebrow>The Bramble &amp; Balm way</Eyebrow>
              <p className="mt-4 font-display text-[clamp(1.5rem,6.2vw,2.4rem)] leading-tight desk:mt-5 desk:text-[clamp(1.6rem,3.2vw,2.7rem)]">
                A quiet kind of luxury, made to be{" "}
                <em className="text-gold">savoured slowly.</em>
              </p>
            </div>
          </div>

          {/* Scene 3: the glass, close up */}
          <div data-scene="3a" className={leftText}>
            <Caption eyebrow="The glass">
              Thick, clear and made to catch every flicker of light.
            </Caption>
          </div>
          <div data-scene="3b" className={rightText}>
            <Caption eyebrow="The cap">
              Champagne gold, finished with a soft shine.
            </Caption>
          </div>

          {/* Scene 4: ingredients, one at a time, pinned to the bottle */}
          <Callout
            name="4a"
            index={0}
            side="left"
            step="01 / 03"
            title="Blackberry extract"
          >
            The berry the whole line is named for.
          </Callout>
          <Callout
            name="4b"
            index={1}
            side="right"
            step="02 / 03"
            title="Hyaluronic acid"
          >
            A water-loving ingredient for a soft, dewy feel.
          </Callout>
          <Callout
            name="4c"
            index={2}
            side="right"
            step="03 / 03"
            title="Niacinamide"
          >
            A skincare staple, in a light, silky formula.
          </Callout>

          {/* Scene 5: the closing words, on ivory. They arrive only once the wash has covered the screen. */}
          <div
            data-scene="5"
            className={`${hidden} inset-0 flex flex-col items-center justify-end px-6 pb-[22%] text-center text-noir desk:justify-center desk:pb-0`}
          >
            <p className="flex items-center gap-4 text-[10px] uppercase tracking-[0.3em] text-wine desk:text-[11px] desk:tracking-[0.34em]">
              <span
                aria-hidden="true"
                className="h-px w-8 bg-wine/60 desk:w-10"
              />
              The collection
              <span
                aria-hidden="true"
                className="h-px w-8 bg-wine/60 desk:w-10"
              />
            </p>
            <h2 className="mt-5 text-[clamp(2.1rem,9vw,3.4rem)] leading-[1.02] desk:mt-6 desk:text-[clamp(2.2rem,5vw,4.4rem)]">
              Six bottles,
              <br />
              <em className="text-wine">one calm routine.</em>
            </h2>
            <span
              aria-hidden="true"
              className="mt-8 block h-12 w-px bg-noir/30 desk:mt-10 desk:h-14"
            />
          </div>
        </div>

        {/* Chapter counter (wide screens) and scroll progress (all screens) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-8 left-[8%] z-40 hidden items-center gap-4 text-[11px] uppercase tracking-[0.3em] text-ivory/60 desk:flex"
        >
          <span data-chapter-index className="text-gold">
            01
          </span>
          <span className="h-px w-8 bg-ivory/30" />
          <span data-chapter-name>Arrival</span>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[26%] right-3 top-[14%] z-40 w-px bg-ivory/15 desk:bottom-[18%] desk:right-5 desk:top-[18%]"
        >
          <div data-progress className="h-full origin-top scale-y-0 bg-gold" />
        </div>

        {/* Vignette and film grain */}
        <div
          data-fade-out
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[44]"
          style={{ background: VIGNETTE }}
        />
        <div
          data-fade-out
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[45] opacity-[0.09]"
          style={{ backgroundImage: GRAIN }}
        />
      </div>
    </section>
  );
}
