import { Info } from "lucide-react";
import { formatRupiah, hardware } from "@/data/marketing";
import { AccessDevice } from "@/components/landing/product-visuals";
import { SectionHeading } from "@/components/landing/section-heading";

export function Hardware() {
  return (
    <section id="produk" className="section section-soft" aria-labelledby="hardware-title" tabIndex={-1}>
      <div className="container-shell">
        <SectionHeading id="hardware-title" eyebrow="Produk NFC & QR" title="Sediakan titik feedback di lokasi yang tepat." intro="Pilih bentuk tag sesuai lokasi dan cara pelanggan berinteraksi dengan bisnis." />
        <div className="hardware-grid">
          {hardware.map((product) => (
            <article className="hardware-card" key={product.name}>
              <div className={`hardware-visual hardware-${product.art}`}><AccessDevice kind={product.art} /></div>
              <div className="hardware-copy">
                <h3>{product.name}</h3>
                <p>{product.description}</p>
                <strong>{"startsAt" in product && "Mulai "}{formatRupiah(product.price)}</strong>
              </div>
            </article>
          ))}
        </div>
        <p className="note"><Info size={19} aria-hidden="true" /><span>Visual dan harga merupakan rancangan. Tag NFC pasif bekerja dengan smartphone yang kompatibel tanpa baterai, Arduino, ESP32, atau pembaca khusus. QR Code bisa dipindai lewat kamera.</span></p>
      </div>
    </section>
  );
}
