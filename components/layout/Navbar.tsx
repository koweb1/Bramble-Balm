import Link from "next/link";
import CartLink from "@/components/layout/CartLink";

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
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8"
      >
        <Link
          href="/"
          className="font-display text-xl tracking-wide text-gold md:text-2xl"
        >
          Bramble &amp; Balm
        </Link>
        <ul className="flex items-center gap-5 text-sm md:gap-8">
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
