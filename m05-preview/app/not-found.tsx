import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center px-4 text-center">
      <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
        TapReview
      </p>
      <h1 className="mt-3 text-2xl font-semibold text-slate-900">
        Tautan tidak tersedia
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-500">
        Titik akses mungkin sudah dinonaktifkan, bisnis sedang ditangguhkan,
        atau token memang tidak valid. Hubungi pemilik usaha untuk mendapatkan
        tautan terbaru.
      </p>
      <div className="mt-6">
        <Link
          href="/"
          className="inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
        >
          Kembali ke beranda demo
        </Link>
      </div>
    </main>
  );
}
