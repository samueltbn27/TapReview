import type { ReactNode } from "react";
import Link from "next/link";
import { BarChart3, CreditCard, Settings, Building2, LayoutDashboard, LogOut, MessageSquare, SmartphoneNfc, Utensils } from "lucide-react";
import { logout } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/dashboard", label: "Ringkasan", Icon: LayoutDashboard },
  { href: "/dashboard/menu", label: "Menu", Icon: Utensils },
  { href: "/dashboard/access-points", label: "Titik akses", Icon: SmartphoneNfc },
  { href: "/dashboard/feedback", label: "Umpan balik", Icon: MessageSquare },
  { href: "/dashboard/analytics", label: "Analitik", Icon: BarChart3 },
  { href: "/dashboard/settings", label: "Profil bisnis", Icon: Settings },
  { href: "/dashboard/subscription", label: "Langganan", Icon: CreditCard },
];

export function DashboardShell({ name, children, admin = false }: {
  name: string;
  children: ReactNode;
  admin?: boolean;
}) {
  const navigation = admin ? [
    { href: "/admin", label: "Pantauan", Icon: LayoutDashboard },
    { href: "/admin/businesses", label: "Bisnis", Icon: Building2 },
    { href: "/admin/subscriptions", label: "Langganan", Icon: CreditCard },
    { href: "/admin/access-points", label: "Titik akses", Icon: SmartphoneNfc },
  ] : links;

  return (
    <div className="min-h-screen bg-slate-50 md:grid md:grid-cols-[14rem_minmax(0,1fr)]">
      <aside className="border-b border-slate-200 bg-white md:border-r md:border-b-0">
        <Link href={admin ? "/admin" : "/dashboard"} className="inline-flex p-4 text-xl font-bold text-teal-800 md:p-6">
          TapReview
        </Link>
        <nav aria-label={admin ? "Navigasi admin" : "Navigasi bisnis"} className="flex flex-wrap gap-1 px-3 pb-3 md:grid md:p-4">
          {navigation.map(({ href, label, Icon }) => (
            <Link key={href} href={href} className="flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-900">
              <Icon size={17} aria-hidden="true" />{label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2 md:px-6">
          <p className="min-w-0 break-words font-semibold">{name}</p>
          <form action={logout}>
            <Button variant="outline" type="submit"><LogOut size={16} aria-hidden="true" /> Keluar</Button>
          </form>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-6 md:px-6">{children}</main>
      </div>
    </div>
  );
}
