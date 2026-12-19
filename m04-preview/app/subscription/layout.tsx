import type { Metadata } from "next";
import type { ReactNode } from "react";
import { requireSubscriptionPreview } from "@/lib/subscription-preview";
import "./subscription.css";

export const metadata: Metadata = { robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function SubscriptionLayout({ children }: { children: ReactNode }) {
  requireSubscriptionPreview();
  return <div className="subscription-page">{children}</div>;
}
