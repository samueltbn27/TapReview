import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Action } from "@/components/landing/action";
import { Brand } from "@/components/landing/brand";
import { pricingHref } from "@/config/site";

export function PreviewPanel({ title, intro, icon, children }: { title: string; intro: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <main className="subscription-panel">
      <header className="subscription-panel-header">
        <Brand />
        <Action href={pricingHref} variant="ghost" size="compact"><ArrowLeft size={16} aria-hidden="true" /> Harga</Action>
      </header>
      <div className="subscription-panel-content">
        {icon}
        <h1>{title}</h1>
        <p className="subscription-intro">{intro}</p>
        {children}
      </div>
    </main>
  );
}
