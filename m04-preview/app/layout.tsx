import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getSiteUrl, site } from "@/config/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: { default: site.title, template: "%s | TapReview" },
  description: site.description,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="id"><body>{children}</body></html>;
}
