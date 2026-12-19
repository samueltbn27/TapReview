"use client";

import { useId, useRef, useState } from "react";
import { QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";

export function QrDialog({ id, label, url, business }: { id: string; label: string; url: string; business: string }) {
  const title = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  const [message, setMessage] = useState("");
  const qr = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/api/v1/access-points/${id}/qr`;

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Tautan disalin.");
    } catch {
      setMessage("Pilih dan salin tautan dari kolom URL.");
    }
  }

  return <>
    <Button type="button" variant="outline" onClick={() => {
      setOpened(true);
      setMessage("");
      dialog.current?.showModal();
    }}><QrCode size={17} aria-hidden="true" /> Tampilkan QR</Button>
    <dialog ref={dialog} aria-labelledby={title}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[min(92vw,32rem)] overflow-auto rounded-2xl bg-white p-5 text-slate-900 shadow-xl backdrop:bg-slate-950/50">
      <div className="mb-3 flex items-start justify-between gap-2">
        <h2 id={title} className="text-lg font-semibold">QR {label}</h2>
        <form method="dialog"><Button type="submit" variant="outline">Tutup</Button></form>
      </div>
      <div className="print-area rounded-xl border border-slate-200 p-4 text-center">
        {/* The private QR route must receive the browser session cookie. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {opened && <img src={`${qr}?format=svg`} alt={`QR Code untuk ${label}`} width={220} height={220} className="mx-auto max-w-full" />}
        <p className="font-semibold">{business}</p><p className="text-sm">{label}</p>
      </div>
      <label className="mt-3 block text-sm">URL NFC dan QR
        <input readOnly value={url} onFocus={(event) => event.currentTarget.select()}
          className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2" />
      </label>
      {url.startsWith("http:") && <p className="mt-2 text-sm text-amber-900">URL lokal ini hanya dapat dibuka dari komputer yang menjalankan TapReview.</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button asChild><a href={`${qr}?format=png&download=1`}>Unduh PNG</a></Button>
        <Button asChild variant="outline"><a href={`${qr}?format=svg&download=1`}>Unduh SVG</a></Button>
        <Button type="button" variant="outline" onClick={copyUrl}>Salin tautan</Button>
        <Button type="button" variant="outline" onClick={() => window.print()}>Cetak QR</Button>
      </div>
      <p role="status" className="mt-1 text-sm text-slate-700">{message}</p>
    </dialog>
  </>;
}
