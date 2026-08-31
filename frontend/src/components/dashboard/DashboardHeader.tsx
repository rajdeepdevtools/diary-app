// cspell:ignore Anurudh wiggle glassmorphism
import React from 'react';
import { Sliders } from 'lucide-react';

interface DashboardHeaderProps {
  dateRange: string;
  setDateRange: (range: string) => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ dateRange, setDateRange }) => {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-700 p-6 sm:p-7 text-white shadow-md border border-blue-500/10 mb-6">
      {/* Ambient background glows */}
      <div className="absolute -right-12 -top-12 w-48 h-48 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -left-12 -bottom-12 w-40 h-40 bg-blue-400/20 rounded-full blur-2xl pointer-events-none"></div>
      
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-white/10 text-blue-100 backdrop-blur-md mb-2.5 border border-white/5">
            Anupriya Sabar Dairy Control Panel
          </span>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight leading-none font-heading flex items-center gap-2">
            {getGreeting()}, Anurudh! <span className="animate-bounce">👋</span>
          </h1>
          <p className="text-blue-100/80 text-xs font-medium mt-2">
            Here's what's happening with your dairy business today.
          </p>
        </div>
        
        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold focus:ring-2 focus:ring-white/20 outline-none transition cursor-pointer text-white backdrop-blur-md hover:bg-white/15"
          >
            <option value="Today" className="text-zinc-800">Today</option>
            <option value="Yesterday" className="text-zinc-800">Yesterday</option>
            <option value="7days" className="text-zinc-800">Last 7 Days</option>
            <option value="ThisWeek" className="text-zinc-800">This Week</option>
            <option value="LastWeek" className="text-zinc-800">Last Week</option>
            <option value="Month" className="text-zinc-800">This Month</option>
            <option value="LastMonth" className="text-zinc-800">Last Month</option>
            <option value="ThisYear" className="text-zinc-800">This Year</option>
          </select>

          <button 
            type="button"
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-zinc-50 text-blue-600 text-xs font-bold transition-all shadow-sm active:scale-95 border border-transparent"
          >
            <Sliders className="w-3.5 h-3.5 text-blue-600" />
            <span>Customize Dashboard</span>
          </button>
        </div>
      </div>
    </div>
  );
};
