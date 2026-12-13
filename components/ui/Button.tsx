import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "gold" | "outline";

type CommonProps = {
  variant?: Variant;
  className?: string;
  children: ReactNode;
};

type LinkProps = CommonProps & { href: string };

type NativeProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & {
    href?: undefined;
  };

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-medium tracking-wide transition-colors duration-500 ease-luxe disabled:cursor-not-allowed disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-noir text-ivory hover:bg-wine",
  gold: "bg-gold text-noir hover:bg-ivory",
  outline: "border border-noir text-noir hover:bg-noir hover:text-ivory",
};

export default function Button(props: LinkProps | NativeProps) {
  const { variant = "primary", className = "", children } = props;
  const classes = `${base} ${variants[variant]} ${className}`;

  if (typeof props.href === "string") {
    return (
      <Link href={props.href} className={classes}>
        {children}
      </Link>
    );
  }

  const native = props as NativeProps;

  return (
    <button
      type={native.type ?? "button"}
      onClick={native.onClick}
      disabled={native.disabled}
      aria-label={native["aria-label"]}
      className={classes}
    >
      {children}
    </button>
  );
}
