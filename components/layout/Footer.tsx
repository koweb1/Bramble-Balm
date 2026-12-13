import Link from "next/link";

const links = [
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/delivery", label: "Delivery" },
  { href: "/returns", label: "Returns" },
  { href: "/privacy", label: "Privacy" },
];

export default function Footer() {
  return (
    <footer className="on-dark bg-noir text-ivory">
      <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
        <p className="font-display text-2xl text-gold">Bramble &amp; Balm</p>
        <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-sm">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="py-1 transition-colors duration-500 ease-luxe hover:text-gold"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-10 text-xs text-ivory/70">
          Bramble &amp; Balm is a concept project. All products, prices and
          ingredients are fictional.
        </p>
      </div>
    </footer>
  );
}
