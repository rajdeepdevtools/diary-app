// cspell:ignore sparkline sparklines Sparkline
import React from 'react';
import { Milk, Wallet, ArrowUpRight, ArrowUp, ArrowDown } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

interface KpiGridProps {
  summary: any;
  trends: any[];
}

export const KpiGrid: React.FC<KpiGridProps> = ({ summary, trends }) => {
  // Sparkline data for different metrics
  const milkSparkData = trends.map((t, i) => ({ value: t.cowMilk + t.buffaloMilk, index: i }));
  const revenueSparkData = trends.map((t, i) => ({ value: t.revenue, index: i }));
  const paymentsSparkData = trends.map((t, i) => ({ value: t.payments || 0, index: i }));
  // Outstanding doesn't have a trend currently, we'll use a generic flat line or hide it

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <KpiCard 
        title="Today's Milk"
        value={summary.todayMilk || '0 L'}
        change={summary.milkChange || 0}
        icon={<Milk className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
        sparklineData={milkSparkData}
        color="blue"
      />
      <KpiCard 
        title="Milk Value"
        value={`₹${(summary.milkValue || 0).toLocaleString('en-IN')}`}
        change={summary.milkValueChange || 0}
        icon={<Wallet className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
        sparklineData={revenueSparkData}
        color="emerald"
      />
      <KpiCard 
        title="Payments Received"
        value={`₹${(summary.collections || 0).toLocaleString('en-IN')}`}
        change={summary.collectionsChange || 0}
        icon={<Wallet className="w-5 h-5 text-purple-600 dark:text-purple-400" />}
        sparklineData={paymentsSparkData}
        color="purple"
      />
      <KpiCard 
        title="Outstanding"
        value={`₹${(summary.outstanding || 0).toLocaleString('en-IN')}`}
        change={0} // We don't have historical outstanding tracking yet
        icon={<ArrowUpRight className="w-5 h-5 text-red-600 dark:text-red-400" />}
        color="red"
      />
    </div>
  );
};

const KpiCard = ({ title, value, change, icon, sparklineData, color }: { title: string, value: string, change: number, icon: React.ReactNode, sparklineData?: any[], color: string }) => {
  const isPositive = change > 0;
  const isZero = change === 0;
  
  const colorMap: Record<string, string> = {
    blue: '#2563eb',
    emerald: '#16a34a',
    purple: '#9333ea',
    red: '#dc2626'
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
            {icon}
          </div>
          <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wide">{title}</p>
        </div>
      </div>
      
      <div className="mt-4 flex items-end justify-between">
        <div>
          <h3 className="text-2xl font-bold text-zinc-900 dark:text-white leading-none">{value}</h3>
          
          <div className="flex items-center gap-1 mt-2">
            {!isZero && (
              <span className={`flex items-center text-xs font-medium ${isPositive ? 'text-emerald-600' : 'text-red-600'}`}>
                {isPositive ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                {Math.abs(change)}%
              </span>
            )}
            {isZero && <span className="text-xs font-medium text-zinc-400">0%</span>}
            <span className="text-[10px] text-zinc-400">vs prev</span>
          </div>
        </div>
        
        {sparklineData && sparklineData.length > 0 && (
          <div className="w-20 h-10 opacity-70">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineData}>
                <defs>
                  <linearGradient id={`color-${title}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={colorMap[color]} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={colorMap[color]} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke={colorMap[color]} 
                  strokeWidth={2}
                  fill={`url(#color-${title})`} 
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};
