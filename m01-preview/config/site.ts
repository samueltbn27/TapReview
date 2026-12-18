import type { PlanId } from "@/config/plans";

export const site = {
  name: "TapReview",
  tagline: "Tap, Share, Improve.",
  description:
    "Kumpulkan feedback pelanggan dengan mudah melalui NFC dan QR Code. Analisis kepuasan pelanggan dan tingkatkan kualitas bisnis bersama TapReview.",
  title: "TapReview — Platform Feedback Pelanggan Berbasis NFC & QR Code",
  year: 2026,
  project: "Proyek Kewirausahaan ITENAS Bandung 2026",
  developer: "Samuel Tambunan",
  developerRole: "Web Developer & Business Management",
};

export function getSiteUrl() {
  const configured = process.env.TAPREVIEW_SITE_URL?.trim();

  if (!configured) return undefined;

  try {
    const url = new URL(configured);
    if (url.protocol === "https:" || url.protocol === "http:") return new URL(url.origin);
  } catch {
    return undefined;
  }

  return undefined;
}

export function getContactHref() {
  const email = process.env.TAPREVIEW_CONTACT_EMAIL?.trim();
  return email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? `mailto:${email}` : undefined;
}

export function planCheckoutHref(planId: PlanId) {
  return planId === "free" ? "/register" : `/subscription/checkout?plan=${planId}`;
}

export const pricingHref = "/#harga";

export const accessPages = {
  kontak: {
    title: "Hubungi TapReview",
    message: "Kontak resmi akan dicantumkan setelah kanal komunikasi tim TapReview ditetapkan.",
    nextHref: "/#layanan",
    nextLabel: "Lihat layanan",
  },
  privasi: {
    title: "Kebijakan privasi",
    message: "Kebijakan privasi resmi akan tersedia saat TapReview siap menerima data pelanggan.",
    nextHref: "/",
    nextLabel: "Kembali ke beranda",
  },
  ketentuan: {
    title: "Ketentuan layanan",
    message: "Ketentuan layanan resmi akan tersedia sebelum akun bisnis dan langganan dibuka.",
    nextHref: "/",
    nextLabel: "Kembali ke beranda",
  },
} as const;

export type AccessPage = keyof typeof accessPages | "masuk";

type Integration = AccessPage | "feedback" | "dashboard";

const integrations: Partial<Record<Integration, string>> = {
  masuk: "/login",
  dashboard: "/dashboard",
};

export function accessHref(page: AccessPage) {
  if (page === "kontak") return getContactHref() ?? integrations.kontak ?? "/akses/kontak";
  return integrations[page] ?? `/akses/${page}`;
}

export function previewHref(module: "feedback" | "dashboard") {
  return integrations[module] ?? "#demo";
}

export function hasPreviewIntegration(module: "feedback" | "dashboard") {
  return Boolean(integrations[module]);
}
