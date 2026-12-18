import Link from "next/link";
import { Brand } from "@/components/landing/brand";
import { accessHref, pricingHref, site } from "@/config/site";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container-shell">
        <div className="footer-grid">
          <div className="footer-brand">
            <Brand />
            <p><strong>{site.tagline}</strong></p>
            <p>Platform feedback pelanggan berbasis NFC dan QR Code untuk membantu bisnis mengevaluasi kualitas produk dan layanan.</p>
          </div>
          <nav aria-label="Produk di footer"><strong>Produk</strong><Link href="/#fitur">Fitur</Link><Link href="/#demo">Demo Produk</Link><Link href="/#produk">Perangkat NFC</Link><Link href={pricingHref}>Harga</Link></nav>
          <nav aria-label="Layanan di footer"><strong>Layanan</strong><Link href="/#layanan">Software House</Link><Link href={accessHref("kontak")}>Konsultasi Bisnis</Link><a href="#faq">FAQ</a></nav>
          <div className="footer-project"><strong>Proyek</strong><p>{site.project}</p><p>{site.developer} · {site.developerRole}</p><Link href={accessHref("kontak")}>Kontak resmi</Link></div>
        </div>
        <div className="footer-bottom">
          <p>Copyright © {site.year} {site.name}.</p>
          <nav aria-label="Informasi legal"><Link href={accessHref("privasi")}>Privacy Policy</Link><Link href={accessHref("ketentuan")}>Terms of Service</Link></nav>
        </div>
      </div>
    </footer>
  );
}
