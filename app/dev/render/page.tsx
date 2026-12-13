import type { Metadata } from "next";
import { notFound } from "next/navigation";
import RenderStudio from "@/components/sections/RenderStudio";

export const metadata: Metadata = {
  title: "Render studio",
  robots: { index: false, follow: false },
};

export default function RenderPage() {
  // Development tool only. In production this page does not exist.
  if (process.env.NODE_ENV !== "development") notFound();

  return <RenderStudio />;
}
