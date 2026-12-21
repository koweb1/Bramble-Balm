import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import LoginRedirect from "@/components/sections/LoginRedirect";
import LogoutButton from "@/components/sections/LogoutButton";
import ProfileForm from "@/components/sections/ProfileForm";
import StatusBadge from "@/components/ui/StatusBadge";
import {
  ensureUserProfile,
  getOrdersForUser,
  getUserProfile,
} from "@/services/account";
import { getSessionUser } from "@/services/session";
import { formatDateTime } from "@/utils/date";
import { formatNaira } from "@/utils/money";
import type { Order } from "@/types/order";
import type { UserProfile } from "@/types/user";

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false, follow: false },
};

async function loadAccount(
  uid: string,
  email: string,
): Promise<{ profile: UserProfile; orders: Order[] } | null> {
  try {
    const [existing, orders] = await Promise.all([
      getUserProfile(uid),
      getOrdersForUser(uid),
    ]);
    const profile = existing ?? (await ensureUserProfile(uid, email, ""));

    return { profile, orders };
  } catch (error) {
    console.error("Account page could not load", error);
    return null;
  }
}

async function AccountContent() {
  // Sessions are per request, so keep this out of the prerender.
  await connection();

  const user = await getSessionUser();

  // No valid session: send the visitor to log in from the browser.
  if (!user) return <LoginRedirect next="/account" />;

  const account = await loadAccount(user.uid, user.email);

  // Never leave the visitor on a loading message if something goes wrong.
  if (!account) {
    return (
      <div className="py-20 text-center">
        <p className="font-display text-3xl">We could not load your account</p>
        <p className="mt-3 text-noir/70">Please try again in a moment.</p>
        <div className="mt-6 flex justify-center gap-6 text-sm">
          <a
            href="/account"
            className="underline underline-offset-4 hover:text-wine"
          >
            Try again
          </a>
          <Link
            href="/shop"
            className="underline underline-offset-4 hover:text-wine"
          >
            Back to the shop
          </Link>
        </div>
      </div>
    );
  }

  const { profile, orders } = account;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl">Your account</h1>
          <p className="mt-3 text-noir/70">{profile.email}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {user.admin && (
            <Link
              href="/admin"
              className="inline-flex min-h-12 items-center rounded-full border border-noir px-7 text-sm font-medium transition-colors duration-500 ease-luxe hover:bg-noir hover:text-ivory"
            >
              Open admin
            </Link>
          )}
          <LogoutButton />
        </div>
      </div>

      <div className="mt-12 grid gap-16 lg:grid-cols-2">
        <section aria-labelledby="profile-heading">
          <h2 id="profile-heading" className="text-2xl">
            Profile
          </h2>
          <div className="mt-6">
            <ProfileForm
              initialName={profile.name}
              initialAddress={profile.savedAddress}
            />
          </div>
        </section>

        <section aria-labelledby="orders-heading">
          <h2 id="orders-heading" className="text-2xl">
            Order history
          </h2>

          {orders.length === 0 ? (
            <div className="mt-6">
              <p className="text-noir/70">You have not placed an order yet.</p>
              <Link
                href="/shop"
                className="mt-3 inline-block underline underline-offset-4 hover:text-wine"
              >
                Shop the collection
              </Link>
            </div>
          ) : (
            <ul className="mt-6 divide-y divide-noir/15 border-y border-noir/15">
              {orders.map((order) => (
                <li key={order.id}>
                  <Link
                    href={`/order/${order.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 py-4 hover:text-wine"
                  >
                    <div>
                      <p className="font-medium">{order.number}</p>
                      <p className="text-sm text-noir/70">
                        {formatDateTime(order.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="text-sm">{formatNaira(order.total)}</p>
                      <StatusBadge status={order.status} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 text-sm text-noir/70">
            Orders placed while you are logged in appear here after payment.
          </p>
        </section>
      </div>
    </>
  );
}

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
      <Suspense
        fallback={
          <p className="py-20 text-center text-noir/70" role="status">
            Loading your account&hellip;
          </p>
        }
      >
        <AccountContent />
      </Suspense>
    </div>
  );
}
