import type { Metadata } from "next";
import InfoPage, { InfoSection } from "@/components/ui/InfoPage";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "What the Bramble & Balm concept store stores about you, and why.",
};

export default function PrivacyPage() {
  return (
    <InfoPage
      eyebrow="Privacy"
      title="What we keep, and why."
      intro="A short, plain description of the information this concept store handles. Last updated December 2026."
    >
      <InfoSection title="A demonstration">
        <p>
          This is a concept project in payment test mode. Please use made-up
          contact and address details. Demo orders and accounts may be deleted
          at any time.
        </p>
      </InfoSection>

      <InfoSection title="What we collect">
        <p>
          At checkout: your name, email, phone number, delivery address and the
          items you ordered. If you create an account: your email, your name and
          an optional saved address.
        </p>
        <p>
          Your cart is kept in your own browser, on your device. When you are
          logged in, a session cookie keeps you signed in.
        </p>
      </InfoSection>

      <InfoSection title="Why we collect it">
        <p>
          Only to run the demonstration: to price and record your order, show
          your confirmation, and show your order history if you have an account.
        </p>
      </InfoSection>

      <InfoSection title="Who handles it">
        <p>
          Firebase (Google) stores the database and handles sign-in. Paystack
          processes payments in test mode, and card details are entered on
          Paystack&rsquo;s own page, never on this site. Vercel hosts the site.
        </p>
      </InfoSection>

      <InfoSection title="Cookies">
        <p>
          Only the cookie that keeps you signed in, and your cart in browser
          storage. There are no advertising or analytics cookies.
        </p>
      </InfoSection>

      <InfoSection title="Your choices">
        <p>
          You can ask for your information to be deleted at any time
          {CONTACT_EMAIL ? (
            <>
              , by writing to{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="underline underline-offset-4 hover:text-wine"
              >
                {CONTACT_EMAIL}
              </a>
            </>
          ) : (
            <>, by contacting the owner of this site</>
          )}
          .
        </p>
        <p>
          If this were a live store, this policy would need to be reviewed
          against Nigerian data-protection rules before taking real orders.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
