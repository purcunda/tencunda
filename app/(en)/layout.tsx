import type { Metadata } from "next";
import type { ReactNode } from "react";
import RootShell from "@/components/RootShell";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://tencunda.com"),
  title: "Ten Restaurant",
};

export default function Layout({ children }: { children: ReactNode }) {
  return <RootShell lang="en">{children}</RootShell>;
}
