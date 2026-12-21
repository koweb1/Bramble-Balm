import type { Metadata } from "next";
import InfoPage, { InfoSection } from "@/components/ui/InfoPage";
import { getDeliveryZones } from "@/services/delivery";
import { formatNaira } from "@/utils/money";

export const metadata: Metadata = {
  title: "Delivery",
  description:
    "How delivery is priced at Bramble & Balm: one fee for Lagos and one for the rest of Nigeria.",
};

export default async function DeliveryPage() {
  const zones = await getDeliveryZones();

  return (
    <InfoPage
      eyebrow="Delivery"
      title="Priced by where you are."
      intro="The delivery fee depends on your state. It is added at checkout, before you pay."
    >
      <InfoSection title="Fees">
        <ul className="divide-y divide-noir/15 border-y border-noir/15">
          {zones.map((zone) => (
            <li
              key={zone.id}
              className="flex items-center justify-between py-3"
            >
              <span>{zone.name}</span>
              <span className="font-medium text-noir">
                {formatNaira(zone.fee)}
              </span>
            </li>
          ))}
        </ul>
      </InfoSection>

      <InfoSection title="How it works">
        <p>
          You choose your state at checkout. Lagos uses the Lagos fee and every
          other state uses the rest-of-Nigeria fee. The fee and the total are
          worked out on our server, so the amount you see is the amount you pay.
        </p>
      </InfoSection>

      <InfoSection title="Delivery times">
        <p>
          Nothing is shipped from this concept store, so there are no real
          delivery times. A live store would list them here, zone by zone.
        </p>
      </InfoSection>

      <InfoSection title="Your order">
        <p>
          After you pay, your order page shows its number, its payment and its
          status. Keep the link if you checked out as a guest.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
