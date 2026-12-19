import Link from "next/link";
import CartLink from "@/components/layout/CartLink";
import MobileMenu from "@/components/layout/MobileMenu";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/account", label: "Account" },
];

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
        className="mx-auto grid h-[var(--header-h)] max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-4 md:flex md:justify-between md:px-8"
      >
        {/* Phones: menu on the left, logo in the middle, bag on the right */}
        <div className="flex justify-start md:hidden">
          <MobileMenu />
        </div>

        <Link
          href="/"
          className="whitespace-nowrap text-center font-display text-[1.2rem] tracking-[0.04em] text-gold md:text-left md:text-2xl md:tracking-wide"
        >
          Bramble &amp; Balm
        </Link>

        <div className="flex justify-end md:hidden">
          <CartLink />
        </div>

        {/* Wide screens: the links on the right */}
        <ul className="hidden items-center gap-8 text-sm md:flex">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="py-2 transition-colors duration-500 ease-luxe hover:text-gold"
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            <CartLink />
          </li>
        </ul>
      </nav>
    </header>
  );
}
