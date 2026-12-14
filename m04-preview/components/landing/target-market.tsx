import { markets } from "@/data/marketing";
import { MarketingIcon } from "@/components/landing/icons";
import { SectionHeading } from "@/components/landing/section-heading";

export function TargetMarket() {
  return (
    <section className="section section-white" aria-labelledby="market-title">
      <div className="container-shell market-grid">
        <SectionHeading id="market-title" eyebrow="Untuk siapa" title="Dibangun untuk kafe dan restoran." intro="TapReview memulai dari bisnis kuliner. Pola feedback yang sama bisa dikembangkan untuk retail, UMKM, dan usaha jasa lainnya." />
        <ul className="market-list">
          {markets.map((market) => <li key={market.name}><MarketingIcon name={market.icon} />{market.name}</li>)}
        </ul>
      </div>
    </section>
  );
}
