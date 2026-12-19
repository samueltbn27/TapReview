import { Brand } from "@/components/brand";
import { LogoutButton } from "@/components/logout-button";
import { NavLink } from "@/components/nav-link";
import { Badge } from "@/components/ui/badge";

export function BusinessShell({
  sessionLabel,
  businessName,
  planName,
  children,
}: {
  sessionLabel: string;
  businessName: string;
  planName: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="hidden border-r border-slate-200 bg-white lg:flex lg:flex-col">
        <div className="flex h-16 items-center border-b border-slate-200 px-5">
          <Brand />
        </div>

        <nav
          aria-label="Navigasi dashboard bisnis"
          className="flex-1 space-y-1 p-3"
        >
          <p className="px-3 pb-2 pt-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            {businessName}
          </p>
          <NavLink href="/dashboard" exact>
            Ringkasan
          </NavLink>
          <NavLink href="/dashboard/access-points">Titik Akses</NavLink>

          <div className="pt-3">
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Modul lain
            </p>
            <p className="px-3 py-1.5 text-xs text-slate-400">
              Menu &amp; feedback (M02)
            </p>
            <p className="px-3 py-1.5 text-xs text-slate-400">
              Langganan (M04)
            </p>
          </div>
        </nav>

        <div className="space-y-2 border-t border-slate-200 p-4 text-xs leading-relaxed text-slate-500">
          <Badge tone="amber">MODE DEMO</Badge>
          <p>
            Shell sementara. Layout final dashboard dikelola M02; komponen titik
            akses dapat dipasang langsung.
          </p>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="lg:hidden">
              <Brand compact />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">
                {businessName}
              </p>
              <p className="text-xs text-slate-500">Paket {planName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden max-w-[200px] truncate text-sm text-slate-600 sm:block">
              {sessionLabel}
            </span>
            <LogoutButton />
          </div>
        </header>

        <div className="border-b border-slate-200 bg-white lg:hidden">
          <nav
            aria-label="Navigasi bisnis seluler"
            className="flex gap-1 overflow-x-auto px-3 py-2"
          >
            <NavLink href="/dashboard" exact>
              <span className="whitespace-nowrap">Ringkasan</span>
            </NavLink>
            <NavLink href="/dashboard/access-points">
              <span className="whitespace-nowrap">Titik Akses</span>
            </NavLink>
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
