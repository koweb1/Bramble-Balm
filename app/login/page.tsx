import type { Metadata } from "next";
import AuthForm from "@/components/sections/AuthForm";

export const metadata: Metadata = {
  title: "Log in",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-5 py-12 md:py-16">
      <AuthForm />
    </div>
  );
}
