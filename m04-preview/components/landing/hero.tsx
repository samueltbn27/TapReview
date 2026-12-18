import { ArrowUpRight, CirclePlay, Nfc, QrCode, Smartphone } from "lucide-react";
import { planCheckoutHref, site } from "@/config/site";
import { Action } from "@/components/landing/action";
import { AccessDevice, FeedbackPhone, MiniDashboard } from "@/components/landing/product-visuals";

export function Hero() {
  return (
    <section className="hero" id="beranda" aria-labelledby="hero-title" tabIndex={-1}>
      <div className="container-shell hero-grid">
        <div className="hero-copy">
          <p className="hero-tag"><span />{site.tagline}</p>
          <h1 id="hero-title">Ubah Feedback Pelanggan Menjadi <span>Pertumbuhan Bisnis.</span></h1>
          <p className="hero-description">TapReview membantu bisnis mengumpulkan dan menganalisis feedback pelanggan melalui teknologi NFC dan QR Code secara praktis, cepat, dan terintegrasi.</p>
          <div className="hero-actions">
            <Action href={planCheckoutHref("free")} arrow>Mulai Gratis</Action>
            <Action href="#demo" variant="outline"><CirclePlay size={19} aria-hidden="true" /> Lihat Demo</Action>
          </div>
          <ul className="hero-benefits">
            <li><Nfc /> Tap NFC</li>
            <li><QrCode /> Scan QR Code</li>
            <li><Smartphone /> Tanpa instal aplikasi</li>
          </ul>
        </div>
        <figure className="hero-figure">
          <div className="hero-art" role="img" aria-label="Ilustrasi NFC Table Stand dengan QR Code, smartphone dengan halaman feedback, dan cuplikan dashboard berisi rating contoh 4,8.">
            <span className="art-ring art-ring-one" aria-hidden="true" />
            <span className="art-ring art-ring-two" aria-hidden="true" />
            <span className="art-dots" aria-hidden="true" />
            <div className="hero-stand"><AccessDevice kind="stand" /></div>
            <div className="hero-phone"><FeedbackPhone /></div>
            <div className="hero-chart"><MiniDashboard /></div>
          </div>
          <figcaption><ArrowUpRight size={14} aria-hidden="true" /> Ilustrasi produk dan data demo</figcaption>
        </figure>
      </div>
    </section>
  );
}
