import Link from "next/link";
import { FiUser } from "react-icons/fi";
import CartLink from "@/components/layout/CartLink";

export default function Navbar() {
  return (
    <header className="on-dark sticky top-0 z-50 border-b border-ivory/10 bg-noir text-ivory">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded focus:bg-ivory focus:px-4 focus:py-2 focus:text-noir"
      >
        Skip to content
      </a>
      <nav
        aria-label="Main"
        className="mx-auto flex h-[var(--header-h)] max-w-7xl items-center justify-between px-4 md:px-8"
      >
        <Link
          href="/"
          className="whitespace-nowrap font-display text-[1.15rem] tracking-wide text-gold md:text-2xl"
        >
          Bramble &amp; Balm
        </Link>

        <ul className="flex items-center gap-0 text-sm md:gap-8">
          <li>
            <Link
              href="/shop"
              className="inline-flex h-11 items-center px-3 transition-colors duration-500 ease-luxe hover:text-gold md:px-0"
            >
              Shop
            </Link>
          </li>
          <li>
            <Link
              href="/account"
              aria-label="Account"
              className="inline-flex h-11 w-11 items-center justify-center transition-colors duration-500 ease-luxe hover:text-gold md:w-auto"
            >
              <FiUser aria-hidden="true" size={20} className="md:hidden" />
              <span className="hidden md:inline">Account</span>
            </Link>
          </li>
          <li>
            <CartLink />
          </li>
        </ul>
      </nav>
    </header>
  );
}
