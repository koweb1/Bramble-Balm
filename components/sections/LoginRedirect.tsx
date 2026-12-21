"use client";

import Link from "next/link";
import { useEffect } from "react";

// Used when a session has expired or is no longer valid. A full page load makes
// sure the login page starts clean.
export default function LoginRedirect({ next }: { next: string }) {
  const href = `/login?next=${encodeURIComponent(next)}`;

  useEffect(() => {
    window.location.replace(href);
  }, [href]);

  return (
    <div className="py-20 text-center" role="status">
      <p className="text-noir/70">Taking you to log in&hellip;</p>
      <Link
        href={href}
        className="mt-4 inline-block underline underline-offset-4 hover:text-wine"
      >
        Log in
      </Link>
    </div>
  );
}
