import { Action } from "@/components/landing/action";
import { DashboardPreview, FeedbackPhone } from "@/components/landing/product-visuals";
import { SectionHeading } from "@/components/landing/section-heading";
import { hasPreviewIntegration, previewHref } from "@/config/site";

export function ProductShowcase() {
  return (
    <section id="demo" className="section section-dark" aria-labelledby="demo-title" tabIndex={-1}>
      <div className="container-shell">
        <SectionHeading id="demo-title" eyebrow="Demo produk" title="Lihat pengalaman pelanggan dan pemilik bisnis." intro="Pratinjau antarmuka dengan data ilustratif. Angka, nama usaha, dan masukan di bawah adalah contoh." />
        <div className="showcase-grid">
          <figure className="showcase-phone">
            <div className="showcase-phone-stage" role="img" aria-label="Pratinjau formulir feedback Kafe Contoh dengan rating, pilihan menu, dan komentar opsional."><FeedbackPhone /></div>
            <figcaption><strong>Halaman feedback pelanggan</strong><span>Demo</span></figcaption>
            {hasPreviewIntegration("feedback") && <Action variant="light" href={previewHref("feedback")} arrow>Buka feedback</Action>}
          </figure>
          <figure className="showcase-dashboard">
            <DashboardPreview />
            <figcaption><strong>Dashboard pemilik bisnis</strong><span>Data ilustratif</span></figcaption>
            {hasPreviewIntegration("dashboard") && <Action variant="light" href={previewHref("dashboard")} arrow>Buka dashboard</Action>}
          </figure>
        </div>
      </div>
    </section>
  );
}
