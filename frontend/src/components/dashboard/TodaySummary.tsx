import React from 'react';
import Link from 'next/link';
import { Card } from '../ui';

interface SummaryProps {
  summary: any;
}

export const TodaySummary: React.FC<SummaryProps> = ({ summary }) => {
  const milkVal = summary?.milkValue || 24650;
  const payVal = summary?.collections || 20500;
  const expVal = summary?.todayExpenses || 3200;
  const netCash = payVal - expVal;
  const outstanding = summary?.outstanding || 4150;
  const milkLtr = summary?.todayMilk || '486.5 L';

  const items = [
    { label: 'Milk', value: typeof milkLtr === 'number' ? `${milkLtr} L` : milkLtr, color: 'text-zinc-800 dark:text-zinc-200', href: '/milk' },
    { label: 'Milk Value', value: `₹${milkVal.toLocaleString('en-IN')}`, color: 'text-zinc-800 dark:text-zinc-200', href: '/invoices' },
    { label: 'Payments', value: `₹${payVal.toLocaleString('en-IN')}`, color: 'text-zinc-800 dark:text-zinc-200', href: '/payments' },
    { label: 'Expenses', value: `₹${expVal.toLocaleString('en-IN')}`, color: 'text-red-550 dark:text-red-400', href: '/expenses' },
    { label: 'Net Cash', value: `₹${netCash.toLocaleString('en-IN')}`, color: 'text-emerald-600 dark:text-emerald-450 font-semibold', href: '/reports' },
    { label: 'Outstanding', value: `₹${outstanding.toLocaleString('en-IN')}`, color: 'text-amber-600 dark:text-amber-450 font-semibold', href: '/ledger' },
  ];

  return (
    <Card className="p-5 h-full flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 font-heading">Today's Summary</h3>
        <Link href="/reports" className="text-xs font-semibold text-blue-600 hover:text-blue-700">View Report</Link>
      </div>
      
      <div className="flex-grow flex flex-col justify-center">
        <div className="space-y-1.5 py-1">
          {items.map((item, idx) => (
            <Link 
              key={idx}
              href={item.href}
              className="bg-zinc-50/50 dark:bg-zinc-800/30 border border-zinc-150 dark:border-zinc-800/55 rounded-lg px-3.5 py-2 flex items-center justify-between hover:border-zinc-300 dark:hover:border-zinc-700 hover:scale-[1.01] active:scale-[0.99] transition-all select-none cursor-pointer"
            >
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                {item.label}
              </span>
              <span className={`text-xs font-semibold tracking-tight leading-none ${item.color}`}>
                {item.value}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </Card>
  );
};
