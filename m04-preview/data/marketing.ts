import type { AccessPage } from "@/config/site";

export const navigation = [
  { label: "Beranda", id: "beranda" },
  { label: "Lihat Demo", id: "demo" },
  { label: "Fitur", id: "fitur" },
  { label: "Cara Kerja", id: "cara-kerja" },
  { label: "Perangkat NFC", id: "produk" },
  { label: "Layanan", id: "layanan" },
  { label: "Harga", id: "harga" },
  { label: "FAQ", id: "faq" },
] as const;

export const problems = [
  { icon: "MessageSquareOff", title: "Feedback jarang masuk", text: "Pelanggan bisa langsung membuka halaman feedback dengan tap NFC atau scan QR di meja maupun kemasan." },
  { icon: "NotebookPen", title: "Masukan tercecer", text: "Simpan rating, kritik, dan saran dalam satu tempat agar tim bisa menindaklanjutinya." },
  { icon: "ChartNoAxesCombined", title: "Sulit menentukan prioritas", text: "Lihat pola rating per menu dan aspek layanan untuk mengetahui bagian yang perlu dibenahi." },
] as const;

export const features = [
  { icon: "ScanLine", title: "NFC dan QR Code", text: "Buka halaman feedback langsung dari meja, kemasan, atau struk.", featured: true },
  { icon: "UserRoundCheck", title: "Feedback tanpa akun", text: "Pelanggan bisa memberi masukan lewat browser tanpa membuat akun.", featured: true },
  { icon: "Star", title: "Rating keseluruhan", text: "Pantau kepuasan pelanggan melalui skala 1–5." },
  { icon: "SlidersHorizontal", title: "Rating aspek bisnis", text: "Bandingkan kualitas makanan, pelayanan, kebersihan, kenyamanan, dan harga." },
  { icon: "Utensils", title: "Rating menu & produk", text: "Pelanggan memilih menu yang dipesan dan memberi rating untuk masing-masing.", featured: true },
  { icon: "MessageSquareText", title: "Kritik dan saran", text: "Sediakan ruang opsional untuk masukan yang perlu dijelaskan pelanggan." },
  { icon: "ChartNoAxesCombined", title: "Dashboard analitik", text: "Lihat tren rating, analitik menu, dan riwayat feedback dari satu tempat.", featured: true },
  { icon: "ListChecks", title: "Manajemen menu", text: "Perbarui daftar menu yang tersedia untuk dinilai pelanggan." },
  { icon: "MapPin", title: "Analitik titik akses", text: "Lihat dari meja atau kanal mana feedback berasal." },
  { icon: "ShoppingBag", title: "Dine-in dan takeaway", text: "Kumpulkan feedback saat pelanggan makan di tempat maupun setelah pesanan dibawa pulang." },
  { icon: "ExternalLink", title: "Google Review opsional", text: "Tautan sukarela bagi semua pelanggan, berapa pun ratingnya, tanpa imbalan." },
  { icon: "Smartphone", title: "Web responsif", text: "Pelanggan mengisi feedback melalui browser di perangkat mereka." },
] as const;

export const steps = [
  { icon: "ScanLine", title: "Tap or Scan", text: "Dekatkan smartphone ke NFC Tag atau pindai QR Code." },
  { icon: "MessageSquareText", title: "Share Feedback", text: "Beri rating, nilai menu yang dipesan, dan tambahkan saran bila perlu." },
  { icon: "ChartNoAxesCombined", title: "Analyze", text: "Pantau rating, masukan, dan sumber feedback di dashboard." },
  { icon: "TrendingUp", title: "Improve", text: "Tentukan prioritas perbaikan produk dan pelayanan dari pola feedback." },
] as const;

export const markets = [
  { name: "Kafe & coffee shop", icon: "Coffee" },
  { name: "Restoran", icon: "Utensils" },
  { name: "Barbershop & salon", icon: "Scissors" },
  { name: "Bengkel", icon: "Wrench" },
  { name: "Laundry", icon: "Shirt" },
  { name: "Retail & jasa UMKM", icon: "Store" },
] as const;

export const hardware = [
  { name: "NFC Table Stand", description: "NFC dan QR Code untuk titik feedback di meja pelanggan.", price: 99000, art: "stand" },
  { name: "NFC Card", description: "Kartu ringkas untuk area kasir atau titik feedback yang fleksibel.", price: 39000, art: "card" },
  { name: "NFC Sticker", description: "Stiker NFC untuk permukaan yang sesuai di area usaha.", price: 19000, art: "sticker" },
  { name: "Custom NFC Kit", description: "Paket NFC dengan desain yang disesuaikan dengan identitas bisnis.", price: 149000, art: "kit", startsAt: true },
] as const;

export const services = [
  { icon: "Code2", name: "Software Development", text: "Website dan aplikasi sesuai kebutuhan operasional bisnis.", price: null, unit: "Sesuai lingkup proyek" },
  { icon: "Settings2", name: "Setup & Installation", text: "Konfigurasi awal TapReview, NFC, QR Code, dan titik akses.", price: 25000 },
  { icon: "SlidersHorizontal", name: "Customization", text: "Penyesuaian desain, fitur, dan alur untuk kebutuhan bisnis.", price: 150000 },
  { icon: "LifeBuoy", name: "Maintenance & Support", text: "Dukungan teknis khusus di luar pemeliharaan standar platform.", price: 150000, unit: "/bulan" },
  { icon: "Plug", name: "System Integration", text: "Hubungkan TapReview ke sistem bisnis, termasuk POS yang kompatibel.", price: 300000 },
] as const;

export const revenueSources = [
  "Software Development Fee",
  "Subscription Fee",
  "Hardware Sales",
  "Setup & Installation Fee",
  "Customization Fee",
  "Maintenance & Support Fee",
  "System Integration Fee",
];

type Plan = {
  name: string;
  price: number;
  summary: string;
  accessPoints: number;
  feedback: string;
  analytics: string;
  menuAnalytics: boolean;
  multiBranch: string;
  action: string;
  target: AccessPage;
  recommended?: boolean;
};

export const plans: ReadonlyArray<Plan> = [
  { name: "Free", price: 0, summary: "Untuk mencoba feedback digital di satu titik.", accessPoints: 1, feedback: "Feedback pelanggan dasar", analytics: "Dashboard dasar", menuAnalytics: false, multiBranch: "—", action: "Mulai Gratis", target: "daftar" },
  { name: "Pro", price: 29000, summary: "Untuk kafe, restoran, dan UMKM yang ingin memahami pelanggannya.", accessPoints: 10, feedback: "Pengelolaan feedback", analytics: "Analitik feedback pelanggan", menuAnalytics: true, multiBranch: "—", action: "Pilih Pro", target: "pro", recommended: true },
  { name: "Business", price: 79000, summary: "Untuk bisnis berkembang dengan lebih banyak titik feedback.", accessPoints: 30, feedback: "Pengelolaan feedback bisnis", analytics: "Analitik lanjutan", menuAnalytics: true, multiBranch: "Direncanakan", action: "Pilih Business", target: "business" },
];

export const advantages = [
  { icon: "Smartphone", title: "Praktis untuk pelanggan", text: "Tap atau scan untuk memberi feedback langsung dari browser, tanpa aplikasi dan registrasi." },
  { icon: "ChartNoAxesCombined", title: "Perbaikan yang lebih terarah", text: "Gunakan rating dan komentar untuk melihat menu, produk, atau layanan yang perlu diprioritaskan." },
  { icon: "Store", title: "Fleksibel untuk UMKM", text: "Mulai dari satu titik akses dengan paket Free, lalu pilih paket sesuai jumlah titik dan kebutuhan analitik." },
  { icon: "Receipt", title: "Cocok dengan alur yang ada", text: "Bisnis tetap memakai sistem pemesanan, pembayaran, kasir, dan POS yang sudah berjalan." },
] as const;

const rupiah = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

export function formatRupiah(price: number) {
  return `Rp${rupiah.format(price)}`;
}

export const faq = [
  { question: "Apa itu TapReview?", answer: "TapReview adalah platform feedback pelanggan berbasis web yang menggunakan NFC dan QR Code untuk mengumpulkan rating, kritik, dan saran. Pemilik bisnis dapat melihat hasilnya melalui dashboard analitik." },
  { question: "Bagaimana cara menggunakan TapReview?", answer: "Pelanggan mendekatkan smartphone ke NFC Tag atau memindai QR Code, lalu mengisi rating dan masukan. Hasilnya masuk ke dashboard bisnis setelah modul feedback dan dashboard terhubung." },
  { question: "Apakah pelanggan harus mengunduh aplikasi?", answer: "Tidak. Halaman feedback bisa dibuka langsung di browser smartphone." },
  { question: "Apakah pelanggan harus membuat akun?", answer: "Tidak. Pelanggan dapat memberi feedback tanpa registrasi. Akun bisnis digunakan oleh pengelola dashboard." },
  { question: "Bagaimana jika smartphone tidak memiliki NFC?", answer: "Pelanggan dapat membuka halaman feedback dengan memindai QR Code menggunakan kamera smartphone." },
  { question: "Apakah TapReview cocok untuk usaha kecil?", answer: "Ya. Paket Free dirancang untuk mencoba satu titik akses dan dashboard dasar, sehingga usaha kecil dapat memulai dari satu lokasi feedback." },
  { question: "Apakah TapReview dapat digunakan untuk takeaway?", answer: "Ya. Letakkan QR Code di kemasan atau struk agar pelanggan bisa memberi feedback setelah menikmati produk." },
  { question: "Apakah TapReview menggantikan sistem kasir atau POS?", answer: "Tidak. TapReview berfokus pada feedback. Bisnis tetap menggunakan sistem kasir, pemesanan, dan pembayaran yang sudah ada." },
  { question: "Apakah produk NFC memerlukan baterai?", answer: "Tidak. Tag NFC pasif bekerja saat didekatkan ke smartphone yang kompatibel dan tidak memerlukan perangkat pembaca khusus seperti Arduino atau ESP32." },
  { question: "Apa perbedaan paket Free, Pro, dan Business?", answer: `Free (${formatRupiah(plans[0].price)}/bulan) mencakup 1 titik akses. Pro (${formatRupiah(plans[1].price)}/bulan) mencakup 10 titik dan analitik menu. Business (${formatRupiah(plans[2].price)}/bulan) mencakup 30 titik dengan analitik lanjutan; dukungan multi-cabang masih direncanakan.` },
  { question: "Apakah biaya langganan mencakup pembelian perangkat NFC?", answer: "Biaya langganan perangkat lunak, produk NFC fisik, dan layanan tambahan dihitung secara terpisah." },
  { question: "Apakah TapReview menyediakan layanan custom software?", answer: "Pengembangan website dan aplikasi khusus termasuk dalam rencana layanan Software House TapReview. Harga bergantung pada cakupan dan kompleksitas pekerjaan." },
  { question: "Apakah pelanggan diwajibkan memberikan Google Review?", answer: "Tidak. Tautan Google Review dirancang sebagai pilihan sukarela bagi semua pelanggan, berapa pun rating mereka. Ulasan tidak diberi imbalan dan tidak menjadi syarat pengiriman feedback internal." },
];
