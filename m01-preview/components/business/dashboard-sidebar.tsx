import Link from "next/link";
import { LayoutDashboard, MessageSquare, Utensils, BarChart3, Settings, LogOut } from "lucide-react";

const DashboardSidebar = () => {
  return (
    <aside className="w-64 border-r border-slate-200 bg-white hidden md:block">
      <div className="p-6 border-b border-slate-200">
        <Link href="/dashboard" className="font-bold text-xl text-teal-700 hover:text-teal-600">
          TapReview
        </Link>
      </div>

      <nav className="p-4 space-y-1">
        <Link
          href="/dashboard"
          className="flex items-center gap-3 px-4 py-2 text-slate-700 hover:bg-slate-50 rounded-md font-medium"
        >
          <LayoutDashboard className="h-5 w-5" />
          Overview
        </Link>
        <Link
          href="/dashboard/inbox"
          className="flex items-center gap-3 px-4 py-2 text-slate-700 hover:bg-slate-50 rounded-md font-medium"
        >
          <MessageSquare className="h-5 w-5" />
          Inbox
        </Link>
        <Link
          href="/dashboard/menu"
          className="flex items-center gap-3 px-4 py-2 text-slate-700 hover:bg-slate-50 rounded-md font-medium"
        >
          <Utensils className="h-5 w-5" />
          Menu
        </Link>
        <Link
          href="/dashboard/analytics"
          className="flex items-center gap-3 px-4 py-2 text-slate-700 hover:bg-slate-50 rounded-md font-medium"
        >
          <BarChart3 className="h-5 w-5" />
          Analitik
        </Link>
        <Link
          href="/dashboard/analytics"
          className="flex items-center gap-3 px-4 py-2 text-slate-700 hover:bg-slate-50 rounded-md font-medium"
        >
          <BarChart3 className="h-5 w-5" />
          Analitik
        </Link>
        <Link
          href="/dashboard/settings"
          className="flex items-center gap-3 px-4 py-2 text-slate-700 hover:bg-slate-50 rounded-md font-medium"
        >
          <Settings className="h-5 w-5" />
          Pengaturan
        </Link>
        <div className="mt-8 pt-6 border-t border-slate-200">
          <p className="px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Modul Lainnya
          </p>
          <div className="px-4 py-2 text-xs text-slate-400 flex items-center justify-between">
            <span>Paket & Token (M04/M05)</span>
            <span className="bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded text-[10px]">Segera</span>
          </div>
        </div>
        {/* Slot untuk M05 Access Points */}
        <Link
          href="/dashboard/access-points"
          className="flex items-center gap-3 px-4 py-2 text-slate-700 hover:bg-slate-50 rounded-md font-medium"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Titik Akses
        </Link>
        {/* Slot untuk M04 Subscription */}
        <Link
          href="/dashboard/subscription"
          className="flex items-center gap-3 px-4 py-2 text-slate-700 hover:bg-slate-50 rounded-md font-medium"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Langganan
        </Link>
      </nav>

      <div className="p-4 border-t border-slate-200">
        <button className="flex items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50 rounded-md font-medium w-full">
          <LogOut className="h-5 w-5" />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default DashboardSidebar;
