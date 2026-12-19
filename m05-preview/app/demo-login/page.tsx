import Link from "next/link";
import { redirect } from "next/navigation";

import { Brand } from "@/components/brand";
import { DemoLoginForm } from "@/components/demo-login-form";
import { Badge } from "@/components/ui/badge";
import { getDemoSession } from "@/lib/session";

export const metadata = {
  title: "Masuk demo — TapReview M05",
};

export default async function DemoLoginPage() {
  const session = await getDemoSession();

  if (session) {
    redirect(session.kind === "admin" ? "/admin" : "/dashboard/access-points");
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center px-4 py-10 sm:px-6">
      <div className="mb-8 flex items-center justify-between">
        <Brand />
        <Link
          href="/"
          className="text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          Kembali
        </Link>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <Badge tone="amber">MODE DEMO</Badge>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
          Pilih peran untuk demo M05
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Autentikasi ini tiruan dan hanya menyimpan peran pada cookie lokal.
          Pada integrasi final, sesi diganti Supabase Auth dengan validasi
          peran di server.
        </p>

        <div className="mt-6">
          <DemoLoginForm />
        </div>

        <p className="mt-6 text-xs leading-relaxed text-slate-400">
          Tidak ada kata sandi, OTP, atau data pribadi yang diminta. Jangan
          memakai mekanisme ini untuk produksi.
        </p>
      </div>
    </main>
  );
}
