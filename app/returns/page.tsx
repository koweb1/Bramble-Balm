import type { Metadata } from "next";
import InfoPage, { InfoSection } from "@/components/ui/InfoPage";

export const metadata: Metadata = {
  title: "Returns",
  description: "A sample returns policy for the Bramble & Balm concept store.",
};

export default function ReturnsPage() {
  return (
    <InfoPage
      eyebrow="Returns"
      title="If it were not right, we would put it right."
      intro="Bramble & Balm is a concept store, so there are no real orders to return. This page shows how a live policy would read."
    >
      <InfoSection title="Test mode">
        <p>
          Payments here run in test mode and never move real money, so there is
          nothing to refund.
        </p>
      </InfoSection>

      <InfoSection title="Sample policy">
        <p>
          Unopened products could be returned within 14 days of delivery for a
          refund to the original payment method.
        </p>
        <p>
          For hygiene reasons, opened skincare would not be accepted back,
          unless it arrived faulty or damaged.
        </p>
      </InfoSection>

      <InfoSection title="Damaged or wrong item">
        <p>
          A live store would ask you to get in touch within 48 hours of
          delivery, with a photo, and would send a replacement or refund the
          item and its delivery fee.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
