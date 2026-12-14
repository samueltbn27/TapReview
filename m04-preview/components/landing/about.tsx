import { ArrowUpRight, ChartNoAxesCombined, MessageSquareText, ScanLine } from "lucide-react";
import { SectionHeading } from "@/components/landing/section-heading";

export function About() {
  return (
    <section className="section section-soft" aria-labelledby="about-title">
      <div className="container-shell about-grid">
        <div className="about-graphic" aria-hidden="true">
          <div className="about-step"><ScanLine /><span>Tap atau scan</span><ArrowUpRight /></div>
          <div className="about-step"><MessageSquareText /><span>Rating & saran</span><ArrowUpRight /></div>
          <div className="about-step"><ChartNoAxesCombined /><span>Dashboard bisnis</span><ArrowUpRight /></div>
        </div>
        <div>
          <SectionHeading id="about-title" eyebrow="Tentang TapReview" title="Satu alur dari pelanggan ke dashboard." intro="TapReview adalah platform feedback berbasis web yang menghubungkan pelanggan dan pemilik bisnis melalui NFC dan QR Code." />
          <p className="body-copy">Pelanggan bisa membuka halaman feedback melalui browser dan menyampaikan masukan tanpa akun. Pemilik bisnis bisa melihat rating, komentar, dan tren kualitas layanan dari satu dashboard.</p>
        </div>
      </div>
    </section>
  );
}
