import { Plus } from "lucide-react";
import { faq } from "@/data/marketing";
import { Action } from "@/components/landing/action";
import { SectionHeading } from "@/components/landing/section-heading";
import { accessHref } from "@/config/site";

export function Faq() {
  return (
    <section className="section section-soft" id="faq" aria-labelledby="faq-title" tabIndex={-1}>
      <div className="container-shell faq-grid">
        <div>
          <SectionHeading id="faq-title" eyebrow="FAQ" title="Pertanyaan yang sering diajukan." />
          <Action href={accessHref("kontak")} variant="ghost" arrow>Hubungi kami</Action>
        </div>
        <div className="faq-list">
          {faq.map(({ question, answer }) => (
            <details name="tapreview-faq" key={question}>
              <summary>{question}<Plus size={19} aria-hidden="true" /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
