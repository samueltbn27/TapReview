import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "TapReview — Modul 05",
  description:
    "Demo super admin, titik akses, QR, dan integrasi NFC untuk TapReview.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
