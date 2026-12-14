import { AudioLines, ChartNoAxesCombined, ChevronDown, Coffee, LayoutDashboard, ListChecks, Nfc, QrCode, Star } from "lucide-react";

const days = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const currentWeek = [12, 16, 11, 19, 17, 25, 28];
const priorWeek = [9, 12, 8, 14, 11, 16, 19];

export function Stars() {
  return <span className="stars" aria-hidden="true">{Array.from({ length: 5 }, (_, i) => <Star key={i} />)}</span>;
}

export function AccessDevice({ kind }: { kind: "stand" | "card" | "sticker" | "kit" }) {
  return (
    <div className={`access-device device-${kind}`} aria-hidden="true">
      <div className="device-face">
        <span className="device-brand"><AudioLines /> TapReview</span>
        <span className="device-title">Tap or Scan</span>
        <div className="device-codes"><QrCode /><Nfc /></div>
      </div>
    </div>
  );
}

export function FeedbackPhone() {
  return (
    <div className="feedback-phone" aria-hidden="true">
      <div className="phone-camera" />
      <div className="phone-app">
        <span className="phone-brand"><AudioLines /> TapReview</span>
        <span className="phone-shop"><Coffee /> Kafe Contoh</span>
        <strong>Bagaimana pengalamanmu?</strong>
        <small>Rating keseluruhan</small>
        <Stars />
        <div className="phone-menu"><span>Menu yang dipesan</span><ChevronDown /></div>
        <div className="phone-comment">Kritik & saran (opsional)</div>
        <span className="phone-submit">Kirim feedback</span>
      </div>
    </div>
  );
}

export function RatingChart({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "rating-chart chart-compact" : "rating-chart"} aria-hidden="true">
      {days.map((day, index) => (
        <div className="chart-column" key={day}>
          <div className="chart-bars">
            <span style={{ height: `${priorWeek[index] / 30 * 100}%` }} />
            <span style={{ height: `${currentWeek[index] / 30 * 100}%` }} />
          </div>
          <span className="chart-day">{day}</span>
        </div>
      ))}
    </div>
  );
}

export function MiniDashboard() {
  return (
    <div className="mini-dashboard" aria-hidden="true">
      <span className="mini-label"><ChartNoAxesCombined /> Analitik Bisnis</span>
      <div className="mini-score"><strong>4,8</strong><Star /><small>Rating rata-rata</small></div>
      <RatingChart compact />
    </div>
  );
}

export function DashboardPreview() {
  return (
    <div className="dashboard-preview" role="group" aria-label="Contoh dashboard dengan data ilustratif">
      <aside className="dashboard-rail" aria-hidden="true">
        <span className="dash-brand"><AudioLines /> TapReview</span>
        <span className="dash-nav-current"><LayoutDashboard /> Ringkasan</span>
        <span><ListChecks /> Menu</span>
        <span><ChartNoAxesCombined /> Feedback</span>
      </aside>
      <div className="dashboard-panel">
        <div className="dashboard-topline"><strong>Ringkasan feedback</strong><span>7 hari terakhir</span></div>
        <div className="dashboard-kpis">
          <div><span>Rating rata-rata</span><strong>4,8 <Star /></strong></div>
          <div><span>Feedback masuk</span><strong>128</strong></div>
          <div><span>Titik aktif</span><strong>8</strong></div>
        </div>
        <div className="dashboard-card">
          <strong>Tren feedback mingguan</strong>
          <p className="sr-only">Jumlah feedback minggu ini dari Senin sampai Minggu {currentWeek.join(", ")}. Minggu sebelumnya {priorWeek.join(", ")}.</p>
          <RatingChart />
        </div>
        <div className="dashboard-details">
          <div className="dashboard-card">
            <strong>Analitik menu</strong>
            <dl><div><dt>Es kopi susu</dt><dd>4,9</dd></div><div><dt>Roti panggang</dt><dd>4,6</dd></div></dl>
          </div>
          <div className="dashboard-card">
            <strong>Aspek layanan</strong>
            <dl><div><dt>Pelayanan</dt><dd>4,8</dd></div><div><dt>Kebersihan</dt><dd>4,7</dd></div></dl>
          </div>
          <div className="dashboard-card">
            <strong>Sumber feedback</strong>
            <dl><div><dt>Dine-in</dt><dd>96</dd></div><div><dt>Takeaway</dt><dd>32</dd></div></dl>
          </div>
          <div className="dashboard-card">
            <strong>Riwayat feedback</strong>
            <p>“Penyajiannya cepat, kopinya enak.”</p>
            <small>Meja 03 · Contoh masukan</small>
          </div>
        </div>
      </div>
    </div>
  );
}
