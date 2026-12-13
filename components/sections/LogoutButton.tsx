"use client";

import { signOut } from "firebase/auth";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { auth } from "@/lib/firebase";

export default function LogoutButton() {
  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    setBusy(true);

    try {
      await fetch("/api/auth/session", { method: "DELETE" });
      await signOut(auth);
    } finally {
      window.location.assign("/");
    }
  }

  return (
    <Button variant="outline" onClick={handleLogout} disabled={busy}>
      {busy ? "Logging out…" : "Log out"}
    </Button>
  );
}
