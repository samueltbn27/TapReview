import { Action } from "@/components/landing/action";
import { accessHref, planCheckoutHref } from "@/config/site";

export function FinalCta() {
  return (
    <section className="section section-white final-cta" aria-labelledby="final-cta-title">
      <div className="container-shell">
        <div className="cta-panel">
          <h2 id="final-cta-title">Dengarkan Pelanggan.<br />Pahami Bisnis. Tumbuh Lebih Baik.</h2>
          <p>Mulai dari satu titik feedback dan pahami apa yang perlu ditingkatkan.</p>
          <div className="cta-actions">
            <Action href={planCheckoutHref("free")} variant="light" arrow>Mulai Gratis</Action>
            <Action href={accessHref("kontak")} variant="outline">Hubungi Kami</Action>
          </div>
        </div>
      </div>
    </section>
  );
}
