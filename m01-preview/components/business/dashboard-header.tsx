import { UserCircle, Bell, Menu } from "lucide-react";

const DashboardHeader = ({ onMenuClick }: { onMenuClick?: () => void }) => {
  return (
    <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-4 md:px-6">
      <div className="flex items-center gap-4">
        <button className="md:hidden" onClick={onMenuClick}>
          <Menu className="h-6 w-6 text-slate-600" />
        </button>
        <h1 className="text-xl font-semibold text-slate-900">Dashboard</h1>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2 text-slate-600 hover:bg-slate-100 rounded-full">
          <Bell className="h-6 w-6" />
          <span className="absolute top-2 right-2 h-2 w-2 bg-red-500 rounded-full"></span>
        </button>

        <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
          <div className="text-right hidden md:block">
            <p className="text-sm font-medium text-slate-900">Demo Business</p>
            <p className="text-xs text-slate-500">Kedai Teduh</p>
          </div>
          <div className="h-10 w-10 bg-teal-100 rounded-full flex items-center justify-center">
            <UserCircle className="h-6 w-6 text-teal-700" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
