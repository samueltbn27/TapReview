import Link from "next/link";
import { Brand } from "@/components/landing/brand";
import { accessHref, site } from "@/config/site";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container-shell">
        <div className="footer-grid">
          <div className="footer-brand">
            <Brand href="#beranda" />
            <p><strong>{site.tagline}</strong></p>
            <p>Platform feedback pelanggan berbasis NFC dan QR Code untuk membantu bisnis mengevaluasi kualitas produk dan layanan.</p>
          </div>
          <nav aria-label="Produk di footer"><strong>Produk</strong><a href="#fitur">Fitur</a><a href="#demo">Demo Produk</a><a href="#produk">Perangkat NFC</a><a href="#harga">Harga</a></nav>
          <nav aria-label="Layanan di footer"><strong>Layanan</strong><a href="#layanan">Software House</a><Link href={accessHref("kontak")}>Konsultasi Bisnis</Link><a href="#faq">FAQ</a></nav>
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
