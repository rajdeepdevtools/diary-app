// cspell:ignore emerald
import React from 'react';
import Link from 'next/link';
import { Milk, CreditCard, AlertCircle, TrendingUp } from 'lucide-react';
import { Card } from '../ui';

export const BusinessHealth: React.FC = () => {
  const items = [
    { name: 'Milk Collection', status: 'Excellent', color: 'emerald', icon: Milk, href: '/milk' },
    { name: 'Payment Collection', status: 'Good', color: 'blue', icon: CreditCard, href: '/payments' },
    { name: 'Outstanding', status: 'Needs Attention', color: 'amber', icon: AlertCircle, href: '/ledger' },
    { name: 'Expenses', status: 'Normal', color: 'purple', icon: TrendingUp, href: '/expenses' },
  ];

  const colors: Record<string, { ring: string, text: string, bg: string }> = {
    emerald: {
      ring: 'border-emerald-500/20 dark:border-emerald-500/30',
      text: 'text-emerald-650 dark:text-emerald-400',
      bg: 'bg-emerald-500/5 dark:bg-emerald-500/10'
    },
    blue: {
      ring: 'border-blue-500/20 dark:border-blue-500/30',
      text: 'text-blue-650 dark:text-blue-400',
      bg: 'bg-blue-500/5 dark:bg-blue-500/10'
    },
    amber: {
      ring: 'border-amber-500/20 dark:border-amber-500/30',
      text: 'text-amber-655 dark:text-amber-400',
      bg: 'bg-amber-500/5 dark:bg-amber-500/10'
    },
    purple: {
      ring: 'border-purple-500/20 dark:border-purple-500/30',
      text: 'text-purple-650 dark:text-purple-400',
      bg: 'bg-purple-500/5 dark:bg-purple-500/10'
    }
  };

  return (
    <Card className="p-5 h-full flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 font-heading">Business Health</h3>
        <Link href="/reports" className="text-xs font-semibold text-blue-600 hover:text-blue-700">View All</Link>
      </div>
      
      <div className="flex-grow flex flex-col justify-center">
        <div className="space-y-2 py-1">
          {items.map((item, idx) => {
            const Icon = item.icon;
            const styles = colors[item.color];
            return (
              <Link 
                key={idx}
                href={item.href}
                className="flex items-center justify-between p-2 rounded-lg bg-zinc-50/50 dark:bg-zinc-800/30 border border-zinc-150 dark:border-zinc-800/50 hover:border-zinc-300 dark:hover:border-zinc-700 hover:scale-[1.02] active:scale-[0.98] transition-all select-none cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-7 h-7 rounded-full border ${styles.ring} ${styles.bg} flex items-center justify-center shadow-sm flex-shrink-0`}>
                    <Icon className={`w-3.5 h-3.5 ${styles.text}`} />
                  </div>
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 truncate">
                    {item.name}
                  </span>
                </div>
                <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full flex-shrink-0 leading-none ${styles.bg} ${styles.text}`}>
                  {item.status}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </Card>
  );
};
