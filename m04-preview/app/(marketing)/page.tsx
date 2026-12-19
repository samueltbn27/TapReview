import type { Metadata } from "next";
import { About } from "@/components/landing/about";
import { Advantages } from "@/components/landing/advantages";
import { Faq } from "@/components/landing/faq";
import { Features } from "@/components/landing/features";
import { FinalCta } from "@/components/landing/final-cta";
import { Footer } from "@/components/landing/footer";
import { Hardware } from "@/components/landing/hardware";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Navbar } from "@/components/landing/navbar";
import { Pricing } from "@/components/landing/pricing";
import { Problems } from "@/components/landing/problems";
import { ProductShowcase } from "@/components/landing/product-showcase";
import { ScrollReveal } from "@/components/landing/scroll-reveal";
import { Services } from "@/components/landing/services";
import { TargetMarket } from "@/components/landing/target-market";
import { accessHref, getSiteUrl, planCheckoutHref, site } from "@/config/site";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  title: { absolute: site.title },
  description: site.description,
  alternates: siteUrl ? { canonical: siteUrl } : undefined,
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: site.name,
    title: site.title,
    description: site.description,
    url: siteUrl,
    images: siteUrl ? [{ url: "/tapreview-social.png", width: 1200, height: 630, alt: site.name + " — " + site.tagline }] : undefined,
  },
  twitter: {
    card: siteUrl ? "summary_large_image" : "summary",
    title: site.title,
    description: site.description,
    images: siteUrl ? ["/tapreview-social.png"] : undefined,
  },
};

export default function LandingPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: site.name,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description: site.description,
    ...(siteUrl && { url: siteUrl.href }),
  };

  return (
    <>
      <a className="skip-link" href="#konten">Lewati ke konten</a>
      <Navbar login={accessHref("masuk")} startFree={planCheckoutHref("free")} />
      <main className="landing-page" id="konten" tabIndex={-1}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
        <Hero />
        <ProductShowcase />
        <HowItWorks />
        <Features />
        <Problems />
        <About />
        <Advantages />
        <TargetMarket />
        <Hardware />
        <Services />
        <Pricing />
        <Faq />
        <FinalCta />
        <ScrollReveal />
      </main>
      <Footer />
    </>
  );
}
