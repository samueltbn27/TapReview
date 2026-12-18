import { AccessDevice } from "@/components/landing/product-visuals";
import { SectionHeading } from "@/components/landing/section-heading";

export function About() {
  return (
    <section className="section section-soft" aria-labelledby="about-title">
      <div className="container-shell about-grid">
        <figure className="about-graphic">
          <AccessDevice kind="stand" />
          <figcaption>Ilustrasi NFC Table Stand TapReview</figcaption>
        </figure>
        <div>
          <SectionHeading id="about-title" eyebrow="Tentang TapReview" title="Satu alur dari pelanggan ke dashboard." intro="TapReview adalah platform feedback berbasis web yang menghubungkan pelanggan dan pemilik bisnis melalui NFC dan QR Code." />
          <p className="body-copy">Pelanggan bisa membuka halaman feedback melalui browser dan menyampaikan masukan tanpa akun. Pemilik bisnis bisa melihat rating, komentar, dan tren kualitas layanan dari satu dashboard.</p>
        </div>
      </div>
    </section>
  );
}
