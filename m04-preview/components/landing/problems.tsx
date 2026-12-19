import { problems } from "@/data/marketing";
import { MarketingIcon } from "@/components/landing/icons";
import { SectionHeading } from "@/components/landing/section-heading";

export function Problems() {
  return (
    <section className="section section-white problems" aria-labelledby="problems-title">
      <div className="container-shell">
        <SectionHeading id="problems-title" eyebrow="Tantangan sehari-hari" title="Kenapa Bisnis Membutuhkan TapReview?" intro="Masukan pelanggan jadi lebih mudah dikumpulkan, ditelusuri, dan digunakan untuk mengevaluasi bisnis." />
        <div className="problem-grid">
          {problems.map((problem) => (
            <article key={problem.title} className="problem-card">
              <span className="icon-tile"><MarketingIcon name={problem.icon} /></span>
              <h3>{problem.title}</h3>
              <p>{problem.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
