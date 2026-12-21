import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { FiPlus } from "react-icons/fi";
import InfoPage from "@/components/ui/InfoPage";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers about the Bramble & Balm concept store, checkout, delivery and accounts.",
};

const QUESTIONS: { question: string; answer: ReactNode }[] = [
  {
    question: "Is Bramble & Balm a real store?",
    answer: (
      <p>
        No. It is a concept project. The products, prices and ingredients are
        fictional, no real money is charged and nothing is shipped.
      </p>
    ),
  },
  {
    question: "Can I try the checkout?",
    answer: (
      <p>
        Yes. Payments run in Paystack&rsquo;s test mode, so you can go through
        the whole flow with test card details, which you can find on{" "}
        <a
          href="https://paystack.com/docs/payments/test-payments/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-4 hover:text-wine"
        >
          Paystack&rsquo;s test payments page
        </a>
        . Please use made-up contact and address details.
      </p>
    ),
  },
  {
    question: "Do I need an account?",
    answer: (
      <p>
        No. You can browse and check out as a guest. An account is optional and
        keeps your orders in one place. If you check out as a guest, keep the
        link on your order confirmation page, because it is how you can check
        that order later.
      </p>
    ),
  },
  {
    question: "How is delivery priced?",
    answer: (
      <p>
        By your state: one fee for Lagos and another for the rest of Nigeria.
        See the{" "}
        <Link
          href="/delivery"
          className="underline underline-offset-4 hover:text-wine"
        >
          delivery page
        </Link>{" "}
        for the current fees.
      </p>
    ),
  },
  {
    question: "Why does the sunscreen show no SPF number?",
    answer: (
      <p>
        A real SPF rating needs laboratory testing. As this is a concept
        product, no rating is claimed.
      </p>
    ),
  },
  {
    question: "Why do some bottles show as pictures instead of 3D?",
    answer: (
      <p>
        Live 3D needs a capable device. On weaker phones, or if you have reduced
        motion switched on, the pages show the same bottles as images, so
        everything stays smooth.
      </p>
    ),
  },
];

export default function FaqPage() {
  return (
    <InfoPage
      eyebrow="FAQ"
      title="Questions, answered calmly."
      intro="Everything you might want to know about this concept store, in one place."
    >
      <div className="border-t border-noir/15">
        {QUESTIONS.map((item) => (
          <details
            key={item.question}
            className="group border-b border-noir/15"
          >
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 font-display text-xl [&::-webkit-details-marker]:hidden">
              {item.question}
              <FiPlus
                aria-hidden="true"
                className="shrink-0 transition-transform duration-500 ease-luxe group-open:rotate-45"
              />
            </summary>
            <div className="pb-6 leading-relaxed text-noir/80">
              {item.answer}
            </div>
          </details>
        ))}
      </div>
    </InfoPage>
  );
}
