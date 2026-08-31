import React from 'react';
import { AlertCircle, TrendingUp, TrendingDown, Info, ChevronRight } from 'lucide-react';
import Link from 'next/link';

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
  const getIcon = (type: string) => {
    switch (type) {
      case 'warning': return <AlertCircle className="w-5 h-5 text-amber-600" />;
      case 'success': return <TrendingUp className="w-5 h-5 text-emerald-600" />;
      case 'info': return <Info className="w-5 h-5 text-blue-600" />;
      default: return <Info className="w-5 h-5 text-blue-600" />;
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
      case 'warning': return 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-900/50';
      case 'success': return 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-900/50';
      case 'info': return 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-900/50';
      default: return 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-900/50';
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm flex flex-col h-full">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Business Insights</h3>
        <p className="text-sm text-zinc-500">Smart analysis of your data</p>
      </div>

      <div className="flex-1 space-y-3">
        {insights && insights.length > 0 ? (
          insights.map((insight, idx) => (
            <div key={idx} className={`p-4 rounded-xl border ${getBgColor(insight.type)} flex flex-col gap-2`}>
              <div className="flex items-start gap-3">
                <div className="mt-0.5">{getIcon(insight.type)}</div>
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-white leading-tight mb-1">{insight.title}</h4>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300">{insight.message}</p>
                </div>
              </div>
              {insight.action && insight.link && (
                <div className="ml-8 mt-1">
                  <Link href={insight.link} className="inline-flex items-center text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
                    {insight.action} <ChevronRight className="w-3 h-3 ml-0.5" />
                  </Link>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="p-4 rounded-xl border bg-zinc-50 dark:bg-zinc-800/50 border-zinc-200 dark:border-zinc-700 flex items-start gap-3">
            <Info className="w-5 h-5 text-zinc-500 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-zinc-900 dark:text-white leading-tight mb-1">Looking Good</h4>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">Everything is running smoothly. We'll alert you if any insights are detected.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
