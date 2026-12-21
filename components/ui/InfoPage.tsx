import type { ReactNode } from "react";

type Props = {
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
};

// A calm, editorial page for the footer content.
export default function InfoPage({ eyebrow, title, intro, children }: Props) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-14 md:px-8 md:py-24">
      <p className="fade-up flex items-center gap-4 text-[11px] uppercase tracking-[0.34em] text-wine">
        <span aria-hidden="true" className="h-px w-10 bg-wine/60" />
        {eyebrow}
      </p>
      <h1
        className="fade-up mt-6 text-[clamp(2.2rem,6vw,4rem)] leading-[1.05]"
        style={{ animationDelay: "100ms" }}
      >
        {title}
      </h1>
      <p
        className="fade-up mt-6 max-w-xl text-lg leading-relaxed text-noir/75"
        style={{ animationDelay: "200ms" }}
      >
        {intro}
      </p>
      <div className="mt-14 space-y-12 border-t border-noir/15 pt-12 md:mt-16 md:pt-14">
        {children}
      </div>
    </div>
  );
}

export function InfoSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-3 md:grid-cols-[12rem_1fr] md:gap-10">
      <h2 className="text-2xl">{title}</h2>
      <div className="space-y-4 leading-relaxed text-noir/80">{children}</div>
    </section>
  );
}
