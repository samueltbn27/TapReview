import { Action } from "@/components/landing/action";
import { DashboardPreview, FeedbackPhone } from "@/components/landing/product-visuals";
import { SectionHeading } from "@/components/landing/section-heading";
import { hasPreviewIntegration, previewHref } from "@/config/site";

export function ProductShowcase() {
  return (
    <section id="demo" className="section section-white product-showcase" aria-labelledby="demo-title" tabIndex={-1}>
      <div className="container-shell">
        <SectionHeading id="demo-title" eyebrow="Demo produk" title="Dari formulir feedback ke dashboard." intro="Lihat contoh tampilan untuk kafe yang menerima feedback dine-in dan takeaway." />
        <div className="showcase-grid">
          <figure className="showcase-phone">
            <figcaption><strong>Formulir feedback pelanggan</strong><span>Data contoh</span></figcaption>
            <div className="showcase-phone-stage" role="img" aria-label="Pratinjau formulir feedback Kafe Contoh dengan rating, pilihan menu, dan komentar opsional."><FeedbackPhone /></div>
            {hasPreviewIntegration("feedback") && <Action variant="outline" href={previewHref("feedback")} arrow>Buka feedback</Action>}
          </figure>
          <figure className="showcase-dashboard">
            <figcaption><strong>Dashboard pemilik bisnis</strong><span>Data contoh</span></figcaption>
            <DashboardPreview />
            {hasPreviewIntegration("dashboard") && <Action variant="outline" href={previewHref("dashboard")} arrow>Buka dashboard</Action>}
          </figure>
        </div>
      </div>
    </section>
  );
}
