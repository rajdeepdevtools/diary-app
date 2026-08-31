// cspell:ignore Anurudh
import React from 'react';
import { motion } from 'framer-motion';

interface DashboardHeaderProps {
  dateRange: string;
  setDateRange: (range: string) => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ dateRange, setDateRange }) => {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const todayStr = new Date().toLocaleDateString('en-GB', { 
    weekday: 'long', 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  });

  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white mb-1">
          {getGreeting()}, Anurudh 👋
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm font-medium">
          Here's your dairy business overview for today. <span className="text-zinc-400 hidden sm:inline">&bull;</span> <span className="block sm:inline mt-1 sm:mt-0">{todayStr}</span>
        </p>
      </div>
      
      <div className="flex gap-2">
        <select
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value)}
          className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-2 text-sm shadow-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none transition cursor-pointer text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800"
        >
          <option value="Today">Today</option>
          <option value="Yesterday">Yesterday</option>
          <option value="7days">Last 7 Days</option>
          <option value="ThisWeek">This Week</option>
          <option value="LastWeek">Last Week</option>
          <option value="Month">This Month</option>
          <option value="LastMonth">Last Month</option>
          <option value="ThisYear">This Year</option>
        </select>
      </div>
    </div>
  );
};
