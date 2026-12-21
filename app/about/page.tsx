import type { Metadata } from "next";
import Link from "next/link";
import InfoPage, { InfoSection } from "@/components/ui/InfoPage";

export const metadata: Metadata = {
  title: "About",
  description:
    "Bramble & Balm is a concept skincare house: six bottles, one calm routine, and a midnight berry garden lit by candlelight.",
};

export default function AboutPage() {
  return (
    <InfoPage
      eyebrow="About"
      title="A midnight berry garden, lit by candlelight."
      intro="Bramble & Balm is a concept skincare house: six bottles, designed from scratch, for one calm daily routine."
    >
      <InfoSection title="The idea">
        <p>
          We imagined a premium skincare brand for the Nigerian market: quiet,
          confident and built around a single berry. The mood is a garden at
          midnight, lit by one candle, in deep plum, champagne gold and soft
          ivory.
        </p>
      </InfoSection>

      <InfoSection title="The routine">
        <p>
          Cleanse, tone, treat, nourish, moisturise, protect. Each of the six
          products has one clear job, and they are meant to be used in that
          order. The hero of the line is the Blackberry Dew Serum.
        </p>
        <p>
          <Link
            href="/shop"
            className="underline underline-offset-4 hover:text-wine"
          >
            Browse the collection
          </Link>
        </p>
      </InfoSection>

      <InfoSection title="How it was made">
        <p>
          This store is a portfolio project, designed and built from end to end:
          the brand, the six bottles (modelled in 3D in code), the storefront, a
          checkout in naira with Paystack test payments, and customer accounts.
        </p>
      </InfoSection>

      <InfoSection title="A note on claims">
        <p>
          Everything here is fictional: the products, the prices and the
          ingredient lists. We make no medical claims, and the sunscreen shows
          no SPF number, because a real one needs laboratory testing.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
