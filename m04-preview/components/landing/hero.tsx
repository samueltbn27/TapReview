import { ChartNoAxesCombined, CirclePlay, MessageSquareText, ScanLine } from "lucide-react";
import { planCheckoutHref } from "@/config/site";
import { Action } from "@/components/landing/action";
import { buttonVariants } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="hero" id="beranda" aria-labelledby="hero-title" tabIndex={-1}>
      <div className="container-shell hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">Untuk kafe, restoran, dan UMKM</p>
          <h1 id="hero-title">Kumpulkan feedback pelanggan <span>lewat NFC dan QR.</span></h1>
          <p className="hero-description">Pelanggan memberi rating dan saran dari browser. Kamu bisa melihat masukan mereka dan tahu apa yang perlu diperbaiki.</p>
          <div className="hero-actions">
            <a className={buttonVariants()} href="#demo"><CirclePlay size={19} aria-hidden="true" /> Lihat Demo</a>
            <Action href={planCheckoutHref("free")} variant="outline" arrow>Mulai Gratis</Action>
          </div>
        </div>
        <figure className="hero-flow">
          <figcaption>Dari meja ke dashboard</figcaption>
          <ol className="hero-flow-list">
            <li>
              <span className="hero-flow-icon"><ScanLine size={22} aria-hidden="true" /></span>
              <div><strong>Tap atau scan</strong><p>Temukan NFC atau QR di meja, kasir, atau kemasan.</p></div>
            </li>
            <li>
              <span className="hero-flow-icon"><MessageSquareText size={22} aria-hidden="true" /></span>
              <div><strong>Kirim feedback</strong><p>Beri rating dan saran tanpa menginstal aplikasi.</p></div>
            </li>
            <li>
              <span className="hero-flow-icon"><ChartNoAxesCombined size={22} aria-hidden="true" /></span>
              <div><strong>Tinjau hasil</strong><p>Lihat tren rating dan masukan di dashboard bisnis.</p></div>
            </li>
          </ol>
        </figure>
      </div>
    </section>
  );
}
