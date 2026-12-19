import type { ReactNode } from "react";
import Link from "next/link";
import { SmartphoneNfc } from "lucide-react";
import { authDestination } from "@/lib/subscription/selection";
import { Button } from "@/components/ui/button";

export const inputClass = "w-full min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-base outline-offset-2 focus-visible:outline-2 focus-visible:outline-teal-700";

const notices: Record<string, string> = {
  format: "Periksa nama bisnis, email, dan kata sandi. Gunakan kata sandi minimal 8 karakter.",
  masuk: "Email atau kata sandi belum dapat digunakan untuk masuk.",
  daftar: "Pendaftaran belum berhasil. Periksa isian atau coba masuk jika sudah punya akun.",
  email_tidak_valid: "Alamat email ditolak oleh Supabase Auth. Gunakan email dengan domain valid (bukan @example.com atau @test.com).",
  batas_email: "Batas pengiriman email verifikasi Supabase tercapai. Coba lagi nanti atau matikan 'Confirm email' di Supabase Auth untuk pengujian.",
  terdaftar: "Akun dan bisnis berhasil didaftarkan. Silakan masuk dengan email dan kata sandi Anda.",
  layanan: "Layanan akun belum tersedia. Coba lagi nanti.",
  verifikasi: "Periksa email Anda untuk menyelesaikan verifikasi akun.",
  tautan: "Tautan verifikasi tidak dapat digunakan. Silakan masuk setelah email terverifikasi.",
  keluar: "Sesi belum dapat diakhiri. Coba lagi dari dashboard.",
};

export function AuthForm({
  mode, notice, action, plan, summary,
}: {
  mode: "login" | "register";
  notice?: string;
  plan?: "pro" | "business";
  summary?: ReactNode;
  action: (formData: FormData) => Promise<void>;
}) {
  const registering = mode === "register";
  const message = notice && Object.hasOwn(notices, notice) ? notices[notice] : null;

  return (
    <main className={summary ? "mx-auto max-w-4xl px-4 py-8 sm:px-6" : "mx-auto max-w-md px-4 py-12 sm:px-6"}>
      <div className="mb-6 flex items-center gap-2 text-lg font-semibold text-teal-800">
        <SmartphoneNfc size={22} aria-hidden="true" /> TapReview
      </div>
      <div className={summary ? "grid items-start gap-5 md:grid-cols-2" : undefined}>
      {summary}
      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
        <h1 className="text-2xl font-bold">{registering ? "Daftar bisnis" : "Masuk ke TapReview"}</h1>
        {message && <p role="status" className="rounded-xl bg-teal-50 p-3 text-sm text-teal-900">{message}</p>}
        {registering && <p className="text-sm text-slate-700">Paket Free aktif saat bisnis terdaftar. Paket ini tidak memerlukan pembayaran.</p>}
        <form action={action} className="space-y-4">
          {plan && <input name="plan" type="hidden" value={plan} />}
          {registering && (
            <label className="block space-y-1 text-sm font-medium">
              <span>Nama bisnis</span>
              <input className={inputClass} name="businessName" autoComplete="organization" minLength={2} maxLength={100} required />
            </label>
          )}
          <label className="block space-y-1 text-sm font-medium">
            <span>Email</span>
            <input className={inputClass} type="email" name="email" autoComplete="email" maxLength={254} required />
          </label>
          <label className="block space-y-1 text-sm font-medium">
            <span>Kata sandi</span>
            <input className={inputClass} name="password" type="password"
              autoComplete={registering ? "new-password" : "current-password"}
              minLength={8} maxLength={128} required />
          </label>
          <Button type="submit" className="w-full">{registering ? "Daftar" : "Masuk"}</Button>
        </form>
        <p className="text-sm text-slate-700">
          {registering ? "Sudah memiliki akun? " : "Belum memiliki akun? "}
          <Link className="font-semibold text-teal-800 underline" href={authDestination(registering ? "/login" : "/register", plan)}>
            {registering ? "Masuk" : "Daftar bisnis"}
          </Link>
        </p>
      </section>
      </div>
    </main>
  );
}
