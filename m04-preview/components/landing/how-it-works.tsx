import { ShoppingBag, Utensils } from "lucide-react";
import { steps } from "@/data/marketing";
import { MarketingIcon } from "@/components/landing/icons";
import { SectionHeading } from "@/components/landing/section-heading";

export function HowItWorks() {
  return (
    <section id="cara-kerja" className="section section-soft" aria-labelledby="workflow-title" tabIndex={-1}>
      <div className="container-shell">
        <SectionHeading id="workflow-title" eyebrow="Cara kerja" title="Empat langkah dari tap hingga evaluasi." />
        <ol className="step-grid">
          {steps.map((step, index) => (
            <li key={step.title}>
              <div className="step-marker"><MarketingIcon name={step.icon} /><span>{index + 1}</span></div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="use-cases">
          <article><span className="icon-tile"><Utensils size={22} aria-hidden="true" /></span><div><h3>Dine-in</h3><p>Letakkan NFC Table Stand di meja. Pelanggan menilai pengalaman makan, pelayanan, kebersihan, kenyamanan, harga, dan menu yang dipesan.</p></div></article>
          <article><span className="icon-tile"><ShoppingBag size={22} aria-hidden="true" /></span><div><h3>Takeaway</h3><p>Pasang QR Code di kemasan atau struk. Setelah menikmati pesanan, pelanggan bisa menilai produk, pelayanan, kemasan, dan harga.</p></div></article>
        </div>
      </div>
    </section>
  );
}
