import { advantages } from "@/data/marketing";
import { MarketingIcon } from "@/components/landing/icons";
import { SectionHeading } from "@/components/landing/section-heading";

export function Advantages() {
  return (
    <section className="section section-white" aria-labelledby="advantages-title">
      <div className="container-shell advantages-grid">
        <SectionHeading id="advantages-title" eyebrow="Keunggulan TapReview" title="Mudah bagi pelanggan, terarah bagi bisnis." />
        <ul>
          {advantages.map((item) => (
            <li key={item.title}>
              <span className="icon-tile"><MarketingIcon name={item.icon} /></span>
              <div><h3>{item.title}</h3><p>{item.text}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
