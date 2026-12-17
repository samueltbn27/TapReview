import { Brand } from "@/components/brand";
import { LogoutButton } from "@/components/logout-button";
import { NavLink } from "@/components/nav-link";
import { Badge } from "@/components/ui/badge";

const navigation = [
  { href: "/admin", label: "Ringkasan", exact: true },
  { href: "/admin/businesses", label: "Bisnis" },
  { href: "/admin/subscriptions", label: "Langganan" },
  { href: "/admin/access-points", label: "Titik Akses" },
];

export function AdminShell({
  sessionLabel,
  children,
}: {
  sessionLabel: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="hidden border-r border-slate-200 bg-white lg:flex lg:flex-col">
        <div className="flex h-16 items-center border-b border-slate-200 px-5">
          <Brand />
        </div>

        <nav aria-label="Navigasi super admin" className="flex-1 space-y-1 p-3">
          <p className="px-3 pb-2 pt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Platform
          </p>
          {navigation.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              exact={item.exact}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-2 border-t border-slate-200 p-4 text-xs leading-relaxed text-slate-500">
          <Badge tone="amber">MODE DEMO</Badge>
          <p>
            Data in-memory. Restart server akan mengembalikan data ke seed awal.
          </p>
          <p className="text-slate-400">Modul 05 · Super Admin &amp; NFC/QR</p>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="lg:hidden">
            <Brand compact />
          </div>
          <div className="hidden items-center gap-3 lg:flex">
            <Badge tone="amber">MODE DEMO</Badge>
            <span className="text-sm text-slate-500">
              Super Admin · Modul 05
            </span>
          </div>
          <div className="flex min-w-0 items-center gap-2">
            <span className="hidden max-w-[240px] truncate text-sm text-slate-600 sm:block">
              {sessionLabel}
            </span>
            <LogoutButton />
          </div>
        </header>

        <div className="border-b border-slate-200 bg-white lg:hidden">
          <nav
            aria-label="Navigasi super admin seluler"
            className="flex gap-1 overflow-x-auto px-3 py-2"
          >
            {navigation.map((item) => (
              <NavLink
                key={item.href}
                href={item.href}
                exact={item.exact}
              >
                <span className="whitespace-nowrap">{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
          {children}
        </main>

        <footer className="border-t border-slate-200 px-4 py-4 text-xs text-slate-400 sm:px-6">
          TapReview M05 — data simulasi, bukan transaksi nyata.
        </footer>
      </div>
    </div>
  );
}
