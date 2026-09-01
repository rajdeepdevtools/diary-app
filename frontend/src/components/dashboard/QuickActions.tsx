import React from 'react';
import Link from 'next/link';
import { Users, Milk, Layers, Banknote, FileSpreadsheet, TrendingUp, BarChart3, ShoppingBag } from 'lucide-react';
import { Card } from '../ui';

export const QuickActions: React.FC = () => {
  const actions = [
    { name: 'Add Customer', path: '/customers', icon: Users, bg: 'bg-blue-500/10', color: 'text-blue-600 dark:text-blue-400' },
    { name: 'Milk Entry', path: '/milk', icon: Milk, bg: 'bg-emerald-500/10', color: 'text-emerald-600 dark:text-emerald-450' },
    { name: 'Sales / Feed POS', path: '/sales', icon: ShoppingBag, bg: 'bg-teal-500/10', color: 'text-teal-600 dark:text-teal-400' },
    { name: 'Bulk Entry', path: '/milk', icon: Layers, bg: 'bg-purple-500/10', color: 'text-purple-600 dark:text-purple-400' },
    { name: 'Record Payment', path: '/payments', icon: Banknote, bg: 'bg-amber-500/10', color: 'text-amber-600 dark:text-amber-400' },
    { name: 'Create Invoice', path: '/invoices', icon: FileSpreadsheet, bg: 'bg-red-500/10', color: 'text-red-605 dark:text-red-405' },
    { name: 'Add Expense', path: '/expenses', icon: TrendingUp, bg: 'bg-pink-500/10', color: 'text-pink-600 dark:text-pink-400' },
    { name: 'View Reports', path: '/reports', icon: BarChart3, bg: 'bg-blue-900/10 dark:bg-blue-500/10', color: 'text-blue-950 dark:text-blue-300' }
  ];

  return (
    <Card className="p-4 flex flex-col justify-between">
      <p className="text-[10px] font-semibold text-zinc-450 dark:text-zinc-500 uppercase tracking-wide leading-none mb-3">Quick Actions</p>
      
      <div className="flex flex-nowrap overflow-x-auto gap-3 py-1 scrollbar-hide">
        {actions.map((act, idx) => {
          const Icon = act.icon;
          return (
            <Link 
              key={idx}
              href={act.path} 
              className="flex-shrink-0 flex items-center gap-2 border border-zinc-200 dark:border-zinc-800/80 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all active:scale-[0.97] text-zinc-700 dark:text-zinc-300 shadow-sm"
            >
              <div className={`w-7 h-7 rounded-md ${act.bg} flex items-center justify-center flex-shrink-0`}>
                <Icon className={`w-4 h-4 ${act.color}`} />
              </div>
              <span>{act.name}</span>
            </Link>
          );
        })}
      </div>
    </Card>
  );
};
