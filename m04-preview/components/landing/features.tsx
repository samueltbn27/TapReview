import { ChevronDown } from "lucide-react";
import { features } from "@/data/marketing";
import { MarketingIcon } from "@/components/landing/icons";
import { SectionHeading } from "@/components/landing/section-heading";

const featured = features.filter((feature) => "featured" in feature);
const additional = features.filter((feature) => !("featured" in feature));

function FeatureList({ items }: { items: ReadonlyArray<(typeof features)[number]> }) {
  return (
    <ul className="feature-grid">
      {items.map((feature) => (
        <li key={feature.title}>
          <span className="icon-tile"><MarketingIcon name={feature.icon} /></span>
          <h3>{feature.title}</h3>
          <p>{feature.text}</p>
        </li>
      ))}
    </ul>
  );
}

export function Features() {
  return (
    <section id="fitur" className="section section-white" aria-labelledby="features-title" tabIndex={-1}>
      <div className="container-shell">
        <SectionHeading id="features-title" eyebrow="Fitur platform" title="Dari rating hingga langkah perbaikan." intro="Demo halaman feedback dan dashboard tersedia di landing page. Fitur platform di bawah ini menggambarkan modul yang akan diintegrasikan." />
        <div className="desktop-content"><FeatureList items={features} /></div>
        <div className="mobile-content">
          <FeatureList items={featured} />
          <details className="mobile-disclosure">
            <summary>
              <span className="disclosure-label-closed">Lihat semua fitur</span>
              <span className="disclosure-label-open">Tampilkan lebih sedikit</span>
              <ChevronDown size={20} aria-hidden="true" />
            </summary>
            <FeatureList items={additional} />
          </details>
        </div>
      </div>
    </section>
  );
}
