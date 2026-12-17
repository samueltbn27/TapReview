import Link from "next/link";

import { Brand } from "@/components/brand";
import { Badge } from "@/components/ui/badge";
import { getDemoState } from "@/lib/mock/store";
import { getDemoSession } from "@/lib/session";

export default async function HomePage() {
  const session = await getDemoSession();
  const samplePoint = getDemoState().accessPoints.find(
    (point) => point.businessId === "biz-kopi-senja" && point.active,
  );

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:py-16">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <Brand />
        <div className="flex items-center gap-2">
          <Badge tone="teal">Modul 05</Badge>
          <Badge tone="amber">MODE DEMO</Badge>
        </div>
      </header>

      <section className="mt-12 max-w-3xl">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          Super Admin &amp; Integrasi NFC/QR
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Implementasi mandiri modul M05 TapReview: pengelolaan titik akses,
          generator QR, monitoring platform, penangguhan bisnis, dan alur
          resolve token yang dipakai NFC maupun QR. Seluruh data adalah seed
          demo in-memory.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={
              session
                ? session.kind === "admin"
                  ? "/admin"
                  : "/dashboard/access-points"
                : "/demo-login"
            }
            className="inline-flex h-10 items-center rounded-lg bg-teal-600 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-teal-700"
          >
            {session ? "Lanjutkan sesi demo" : "Masuk sebagai demo"}
          </Link>
          {samplePoint ? (
            <Link
              href={`/f/${samplePoint.publicToken}`}
              className="inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              Buka contoh halaman publik
            </Link>
          ) : null}
          <a
            href="/api/v1/admin/overview"
            className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
          >
            Cek API overview
          </a>
        </div>
      </section>

      <section className="mt-12 grid gap-4 sm:grid-cols-3">
        {[
          {
            title: "Titik akses",
            body: "Buat, aktifkan, nonaktifkan, dan batasi titik sesuai paket. Token tetap stabil untuk QR dan NFC.",
          },
          {
            title: "QR generator",
            body: "QR dibuat di server dari URL token yang sama dengan NFC. Unduh SVG untuk cetak atau PNG untuk berbagi.",
          },
          {
            title: "Super admin",
            body: "Pantau bisnis, langganan simulasi, dan titik akses. Suspend langsung menutup akses publik.",
          },
        ].map((item) => (
          <article
            key={item.title}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <h2 className="text-sm font-semibold text-slate-900">
              {item.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
              {item.body}
            </p>
          </article>
        ))}
      </section>

      <section className="mt-12 rounded-xl border border-amber-200 bg-amber-50/60 p-5">
        <h2 className="text-sm font-semibold text-amber-900">
          Batas demo yang perlu diketahui
        </h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-amber-900/80">
          <li>
            Data disimpan di memori server; restart menghapus perubahan dan
            mengembalikan seed.
          </li>
          <li>
            Belum memakai Supabase. Schema, RLS, dan RPC limit atomik tetap
            tanggung jawab M03.
          </li>
          <li>
            QR akan menunjuk <code>http://localhost:3000</code> sampai{" "}
            <code>APP_URL</code> diatur ke URL HTTPS/LAN.
          </li>
          <li>
            Halaman <code>/f/[token]</code> hanya pratinjau resolve; form
            feedback final milik M01.
          </li>
        </ul>
      </section>

      <footer className="mt-12 border-t border-slate-200 pt-6 text-xs text-slate-400">
        TapReview — Tap, Share, Improve. Implementasi M05 untuk Kewirausahaan
        Informatika ITENAS.
      </footer>
    </main>
  );
}
