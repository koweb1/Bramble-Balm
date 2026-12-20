"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { FiX } from "react-icons/fi";
import { useCart } from "@/hooks/useCart";

gsap.registerPlugin(useGSAP);

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/account", label: "Account" },
  { href: "/cart", label: "Cart" },
];

// The menu button and full-screen menu for phones and upright tablets.
export default function MobileMenu() {
  const { totalItems, ready } = useCart();
  const [open, setOpen] = useState(false);
  // The page the visitor is on, read in the browser when the menu opens.
  const [current, setCurrent] = useState("");

  const overlayRef = useRef<HTMLDivElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);

  // One paused timeline: the menu opens like a curtain, then the links slide up one by one.
  useGSAP(
    () => {
      const overlay = overlayRef.current;
      if (!overlay) return;

      const lines = overlay.querySelectorAll(".menu-line");
      const fades = overlay.querySelectorAll("[data-menu-fade]");

      const tl = gsap.timeline({ paused: true });

      tl.set(overlay, { autoAlpha: 1 })
        .fromTo(
          overlay,
          { clipPath: "inset(0 0 100% 0)" },
          { clipPath: "inset(0 0 0% 0)", duration: 0.7, ease: "power4.inOut" },
        )
        .fromTo(
          lines,
          { yPercent: 110 },
          { yPercent: 0, duration: 0.8, stagger: 0.07, ease: "power3.out" },
          0.25,
        )
        .fromTo(
          fades,
          { opacity: 0 },
          { opacity: 1, duration: 0.6, stagger: 0.1 },
          0.55,
        );

      timeline.current = tl;

      return () => {
        tl.kill();
      };
    },
    { scope: overlayRef },
  );

  function openMenu() {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    setCurrent(window.location.pathname);
    setOpen(true);
    timeline.current?.timeScale(reduce ? 20 : 1).play();
    requestAnimationFrame(() => closeButtonRef.current?.focus());
  }

  function closeMenu(returnFocus = true) {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    setOpen(false);
    timeline.current?.timeScale(reduce ? 20 : 1.3).reverse();
    if (returnFocus) openButtonRef.current?.focus();
  }

  // The page behind the menu does not scroll.
  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // If the screen grows to the wide header, the menu goes away.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");

    const onChange = () => {
      if (!query.matches) return;
      timeline.current?.progress(0).pause();
      setOpen(false);
    };

    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  // Escape closes the menu. Tab stays inside it.
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu();
      return;
    }

    if (event.key !== "Tab") return;

    const focusable = overlayRef.current?.querySelectorAll<HTMLElement>(
      "a[href], button:not([disabled])",
    );

    if (!focusable || focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <>
      <button
        ref={openButtonRef}
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={openMenu}
        className="flex h-11 w-11 items-center justify-start md:hidden"
      >
        <span aria-hidden="true" className="flex flex-col gap-[7px]">
          <span className="block h-px w-6 bg-ivory" />
          <span className="block h-px w-4 bg-gold" />
        </span>
      </button>

      <div
        id="mobile-menu"
        ref={overlayRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!open}
        onKeyDown={handleKeyDown}
        className="on-dark invisible fixed inset-0 z-[70] flex flex-col overflow-y-auto text-ivory md:hidden"
        style={{
          background:
            "radial-gradient(ellipse at 20% 0%, #3a1334 0%, #1c0b19 62%)",
        }}
      >
        <div className="grid h-[var(--header-h)] shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-ivory/10 px-4">
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close menu"
            onClick={() => closeMenu()}
            className="flex h-11 w-11 items-center justify-start"
          >
            <FiX aria-hidden="true" size={24} />
          </button>
          <span className="font-display text-[1.2rem] tracking-[0.04em] text-gold">
            Bramble &amp; Balm
          </span>
          <span />
        </div>

        <nav
          aria-label="Mobile"
          className="flex flex-1 flex-col justify-center px-6 py-10"
        >
          <ul className="space-y-1">
            {LINKS.map((link, index) => {
              const isCurrent =
                link.href === "/"
                  ? current === "/"
                  : current.startsWith(link.href);

              return (
                <li key={link.href} className="overflow-hidden">
                  <Link
                    href={link.href}
                    onClick={() => closeMenu(false)}
                    aria-current={isCurrent ? "page" : undefined}
                    className="menu-line flex items-baseline gap-4 py-2 font-display text-[clamp(2.6rem,13vw,3.6rem)] leading-[1.05]"
                  >
                    <span
                      aria-hidden="true"
                      className="w-6 font-sans text-[11px] tracking-[0.3em] text-gold/70"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className={isCurrent ? "italic text-gold" : ""}>
                      {link.label}
                    </span>
                    {link.href === "/cart" && ready && totalItems > 0 && (
                      <span className="font-sans text-sm text-ivory/60">
                        ({totalItems})
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <p
          data-menu-fade
          className="shrink-0 px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-[11px] uppercase tracking-[0.28em] text-ivory/50"
        >
          A concept skincare store &middot; Test mode
        </p>
      </div>
    </>
  );
}
