import { Action } from "@/components/landing/action";
import { MarketingIcon } from "@/components/landing/icons";
import { SectionHeading } from "@/components/landing/section-heading";
import { accessHref } from "@/config/site";
import { formatRupiah, revenueSources, services } from "@/data/marketing";

export function Services() {
  return (
    <section id="layanan" className="section section-white" aria-labelledby="services-title" tabIndex={-1}>
      <div className="container-shell services-grid">
        <div className="services-intro">
          <SectionHeading id="services-title" eyebrow="Software House" title="Dukungan untuk kebutuhan bisnis yang lebih spesifik." intro="TapReview menggabungkan platform berlangganan dengan produk NFC dan layanan Software House. Layanan berikut merupakan rencana pengembangan dan sebagian masih menunggu kesiapan prototipe." />
          <Action href={accessHref("kontak")} variant="outline" arrow>Konsultasi Kebutuhan Bisnis</Action>
          <details className="business-model">
            <summary>Model pendapatan TapReview</summary>
            <p>Model Hybrid Software House mencakup tujuh sumber pendapatan.</p>
            <ul>{revenueSources.map((source) => <li key={source}>{source}</li>)}</ul>
          </details>
        </div>
        <div>
          <ul className="services-list" aria-label="Layanan dan rancangan harga">
            {services.map((service) => (
              <li key={service.name}>
                <span className="icon-tile"><MarketingIcon name={service.icon} size={20} /></span>
                <div><h3>{service.name}</h3><p>{service.text}</p></div>
                <span className="service-price">
                  {service.price === null ? service.unit : `Mulai ${formatRupiah(service.price)}${"unit" in service ? service.unit : ""}`}
                </span>
              </li>
            ))}
          </ul>
          <p className="services-note">Harga merupakan rancangan dan dapat disesuaikan dengan lingkup pekerjaan.</p>
        </div>
      </div>
    </section>
  );
}
