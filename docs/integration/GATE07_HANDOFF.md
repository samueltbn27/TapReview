# Gate 07 · Handoff deployment

PM meninjau verdict Gate 06 sebelum memberi izin mengubah Supabase Cloud atau Vercel. Gate 06 hanya menyiapkan pekerjaan lokal.

1. Setujui commit kandidat, environment staging terisolasi, project Supabase tujuan, origin HTTPS, dan pemilik akses deployment. Sebelum menerima data pelanggan nyata, minta PM menetapkan kanal kontak, konten kebijakan privasi dan ketentuan layanan resmi. Halaman yang tersedia saat ini memberikan fallback informatif.
2. Uji backup dan restore sesuai kebijakan lingkungan. Tinjau urutan migration dan grant sebelum tindakan remote.
3. Konfigurasikan Auth Site URL, callback/confirmation allowlist, peran admin, dan SMTP. Konfigurasikan Vercel dengan direktori `m01-preview/`, Node.js 24.x dan environment variables yang sesuai.
4. Deploy Preview yang disetujui dengan data sintetis, jalankan smoke persistent, verifikasi proteksi rute dan URL kanonis. Promosikan ke produksi hanya setelah review PM dan rencana rollback terverifikasi.
5. Setelah domain stabil, lanjutkan kartu TapsHere THB-0031 dan QR fisik di Gate 08. Gate 06 tidak membuka dashboard vendor, mengubah target, atau menulis ulang tag.

[Deployment runbook](DEPLOYMENT_RUNBOOK.md) · [Kontrak NFC/QR](NFC-QR-CONTRACT.md) · [Roadmap](../INTEGRATION_ROADMAP.md)
