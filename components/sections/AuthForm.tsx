"use client";

import { FirebaseError } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import type { User } from "firebase/auth";
import { useState } from "react";
import type { FormEvent } from "react";
import Button from "@/components/ui/Button";
import FormField, { inputClass } from "@/components/ui/FormField";
import { auth } from "@/lib/firebase";

type Mode = "login" | "signup" | "reset";

const resetMessage =
  "If an account exists for that email, we have sent a link to reset your password.";

const headings: Record<Mode, string> = {
  login: "Log in",
  signup: "Create your account",
  reset: "Reset your password",
};

function getNextPath(): string {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//")
    ? next
    : "/account";
}

function messageFor(error: unknown): string {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return "Incorrect email or password.";
      case "auth/email-already-in-use":
        return "An account with this email already exists. Try logging in.";
      case "auth/weak-password":
        return "Choose a stronger password (at least 8 characters).";
      case "auth/invalid-email":
        return "Enter a valid email address.";
      case "auth/too-many-requests":
        return "Too many attempts. Please wait a moment and try again.";
      case "auth/network-request-failed":
        return "Network problem. Check your connection and try again.";
    }
  }

  return "Something went wrong. Please try again.";
}

async function startSession(user: User, name?: string) {
  const idToken = await user.getIdToken();

  const response = await fetch("/api/auth/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken, name }),
  });

  if (!response.ok) throw new Error("Could not start a session");
}

export default function AuthForm() {
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function switchMode(next: Mode) {
    setMode(next);
    setError("");
    setMessage("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);

    try {
      if (mode === "reset") {
        await sendPasswordResetEmail(auth, email.trim());
        setMessage(resetMessage);
        setBusy(false);
        return;
      }

      if (mode === "signup") {
        const credential = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );
        await updateProfile(credential.user, { displayName: name.trim() });
        await startSession(credential.user, name.trim());
      } else {
        const credential = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );
        await startSession(credential.user);
      }

      // A full page load makes sure the server sees the new cookie.
      window.location.assign(getNextPath());
    } catch (err) {
      const invalidEmail =
        err instanceof FirebaseError && err.code === "auth/invalid-email";

      if (mode === "reset" && !invalidEmail) {
        // Same message whether or not the account exists.
        setMessage(resetMessage);
      } else {
        setError(messageFor(err));
      }

      setBusy(false);
    }
  }

  return (
    <div>
      <h1 className="text-4xl">{headings[mode]}</h1>
      {mode === "login" && (
        <p className="mt-3 text-noir/70">
          You can browse and buy without an account. Log in to see your order
          history.
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        {mode === "signup" && (
          <FormField id="auth-name" label="Full name">
            <input
              id="auth-name"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClass}
            />
          </FormField>
        )}

        <FormField id="auth-email" label="Email">
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClass}
          />
        </FormField>

        {mode !== "reset" && (
          <FormField id="auth-password" label="Password">
            <input
              id="auth-password"
              type="password"
              autoComplete={
                mode === "signup" ? "new-password" : "current-password"
              }
              required
              minLength={mode === "signup" ? 8 : undefined}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={inputClass}
            />
          </FormField>
        )}

        {error && (
          <p role="alert" className="text-sm text-wine">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="text-sm text-noir/80">
            {message}
          </p>
        )}

        <Button type="submit" disabled={busy} className="w-full">
          {busy
            ? "Please wait…"
            : mode === "login"
              ? "Log in"
              : mode === "signup"
                ? "Create account"
                : "Send reset link"}
        </Button>
      </form>

      <div className="mt-6 flex flex-col items-start gap-1 text-sm">
        {mode === "login" && (
          <>
            <button
              type="button"
              onClick={() => switchMode("reset")}
              className="min-h-11 underline underline-offset-4 hover:text-wine"
            >
              Forgot your password?
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className="min-h-11 underline underline-offset-4 hover:text-wine"
            >
              New here? Create an account
            </button>
          </>
        )}
        {mode === "signup" && (
          <button
            type="button"
            onClick={() => switchMode("login")}
            className="min-h-11 underline underline-offset-4 hover:text-wine"
          >
            Already have an account? Log in
          </button>
        )}
        {mode === "reset" && (
          <button
            type="button"
            onClick={() => switchMode("login")}
            className="min-h-11 underline underline-offset-4 hover:text-wine"
          >
            Back to log in
          </button>
        )}
      </div>
    </div>
  );
}
