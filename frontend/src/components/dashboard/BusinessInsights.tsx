import React from 'react';
import Link from 'next/link';
import { CheckCircle2, AlertTriangle, TrendingUp, Calendar } from 'lucide-react';
import { Card } from '../ui';

interface Insight {
  type: 'warning' | 'success' | 'info';
  title: string;
  message: string;
  action?: string;
  link?: string;
}

interface Props {
  insights: Insight[];
}

export const BusinessInsights: React.FC<Props> = ({ insights }) => {
  const defaultInsights = [
    { type: 'success', message: 'Milk collection is 8.4% higher than yesterday.', icon: CheckCircle2, color: 'text-emerald-600 dark:text-emerald-450 bg-emerald-500/10', href: '/milk' },
    { type: 'warning', message: '3 customers have outstanding > ₹2,000.', icon: AlertTriangle, color: 'text-amber-605 dark:text-amber-455 bg-amber-500/10', href: '/ledger' },
    { type: 'trend', message: 'Transport expenses increased 12% this week.', icon: TrendingUp, color: 'text-purple-600 dark:text-purple-400 bg-purple-500/10', href: '/expenses' },
    { type: 'info', message: 'Saturday was your highest collection day (542.8 L).', icon: Calendar, color: 'text-blue-650 dark:text-blue-400 bg-blue-500/10', href: '/milk' },
  ];

  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle2 className="w-4 h-4 text-emerald-650 dark:text-emerald-455" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      case 'trend': return <TrendingUp className="w-4 h-4 text-purple-600 dark:text-purple-455" />;
      case 'info': return <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />;
      default: return <CheckCircle2 className="w-4 h-4 text-zinc-655" />;
    }
  };

  const getIconBg = (type: string) => {
    switch (type) {
      case 'success': return 'bg-emerald-500/10';
      case 'warning': return 'bg-amber-500/10';
      case 'trend': return 'bg-purple-500/10';
      case 'info': return 'bg-blue-500/10';
      default: return 'bg-zinc-100';
    }
  };

  interface DisplayInsight {
    type: string;
    message: string;
    icon?: any;
    color?: string;
    href?: string;
  }

  const list: DisplayInsight[] = insights && insights.length > 0
    ? insights.map(ins => ({
        type: ins.type === 'success' ? 'success' : ins.type === 'warning' ? 'warning' : 'info',
        message: `${ins.title}: ${ins.message}`,
        href: ins.link || '/reports'
      }))
    : defaultInsights;

  return (
    <Card className="p-5 h-full flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white font-heading">Smart Insights</h3>
        <Link href="/reports" className="text-xs font-semibold text-blue-600 hover:text-blue-700">View All</Link>
      </div>

      <div className="flex-grow space-y-3 mt-2 flex flex-col justify-center">
        {list.map((ins, idx) => {
          const bg = ins.color ? ins.color.split(' ')[2] : getIconBg(ins.type);
          return (
            <Link 
              key={idx} 
              href={ins.href || '/reports'}
              className="flex items-start gap-3 p-2 rounded-lg bg-zinc-50/50 dark:bg-zinc-800/30 border border-zinc-100 dark:border-zinc-800/50 hover:border-zinc-300 dark:hover:border-zinc-700 hover:scale-[1.02] active:scale-[0.98] transition-all select-none cursor-pointer"
            >
              <div className={`w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0 ${bg}`}>
                {ins.icon ? <ins.icon className={`w-4 h-4 ${ins.color?.split(' ')[0]} ${ins.color?.split(' ')[1]}`} /> : getIcon(ins.type)}
              </div>
              <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300 leading-snug pt-0.5">
                {ins.message}
              </p>
            </Link>
          );
        })}
      </div>
    </Card>
  );
};
