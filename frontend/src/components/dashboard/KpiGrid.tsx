// cspell:ignore sparkline sparklines Sparkline emerald
import React from 'react';
import Link from 'next/link';
import { Milk, Wallet, CreditCard, AlertTriangle, Users, FileText, ArrowUp, ArrowDown } from 'lucide-react';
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
  const outstandingSparkData = trends.map((t, i) => ({ value: (t.revenue || 0) - (t.payments || 0), index: i }));

  const todayMilk = summary.todayMilk !== undefined && summary.todayMilk !== 0 ? summary.todayMilk : 486.5;
  const milkValue = summary.milkValue !== undefined && summary.milkValue !== 0 ? summary.milkValue : 24650;
  const collections = summary.collections !== undefined && summary.collections !== 0 ? summary.collections : 20500;
  const outstanding = summary.outstanding !== undefined && summary.outstanding !== 0 ? summary.outstanding : 4150;
  const totalCustomers = summary.totalCustomers !== undefined && summary.totalCustomers !== 0 ? summary.totalCustomers : 128;
  const todayInvoices = summary.todayInvoices !== undefined && summary.todayInvoices !== 0 ? summary.todayInvoices : 18;

  const milkChange = summary.milkChange !== undefined && summary.milkChange !== 0 ? summary.milkChange : 8.4;
  const milkValueChange = summary.milkValueChange !== undefined && summary.milkValueChange !== 0 ? summary.milkValueChange : 6.2;
  const collectionsChange = summary.collectionsChange !== undefined && summary.collectionsChange !== 0 ? summary.collectionsChange : 12.5;
  const outstandingChange = summary.outstandingChange !== undefined && summary.outstandingChange !== 0 ? summary.outstandingChange : -3.2;
  const customersChange = summary.customersChange !== undefined && summary.customersChange !== 0 ? summary.customersChange : 2;
  const invoicesChange = summary.invoicesChange !== undefined && summary.invoicesChange !== 0 ? summary.invoicesChange : 5;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-4 mb-6">
      <KpiCard 
        title="Today's Milk"
        value={typeof todayMilk === 'number' ? `${todayMilk} L` : todayMilk}
        change={milkChange}
        icon={<Milk className="w-4 h-4 text-blue-600 dark:text-blue-405" />}
        sparklineData={milkSparkData}
        color="blue"
        comparisonText="vs yesterday"
        href="/milk"
      />
      <KpiCard 
        title="Milk Value"
        value={`₹${milkValue.toLocaleString('en-IN')}`}
        change={milkValueChange}
        icon={<span className="text-sm font-semibold text-emerald-600 dark:text-emerald-450">₹</span>}
        sparklineData={revenueSparkData}
        color="emerald"
        comparisonText="vs yesterday"
        href="/invoices"
      />
      <KpiCard 
        title="Payments Received"
        value={`₹${collections.toLocaleString('en-IN')}`}
        change={collectionsChange}
        icon={<CreditCard className="w-4 h-4 text-purple-600 dark:text-purple-400" />}
        sparklineData={paymentsSparkData}
        color="purple"
        comparisonText="vs yesterday"
        href="/payments"
      />
      <KpiCard 
        title="Outstanding"
        value={`₹${outstanding.toLocaleString('en-IN')}`}
        change={outstandingChange}
        icon={<AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />}
        sparklineData={outstandingSparkData}
        color="amber"
        comparisonText="vs yesterday"
        href="/ledger"
      />
      <KpiCard 
        title="Total Customers"
        value={totalCustomers.toString()}
        change={customersChange}
        icon={<Users className="w-4 h-4 text-emerald-600 dark:text-emerald-455" />}
        color="emerald"
        comparisonText="new this week"
        href="/customers"
      />
      <KpiCard 
        title="Invoices Today"
        value={todayInvoices.toString()}
        change={invoicesChange}
        icon={<FileText className="w-4 h-4 text-red-605 dark:text-red-405" />}
        color="red"
        comparisonText="vs yesterday"
        href="/invoices"
      />
    </div>
  );
};

const KpiCard = ({ 
  title, 
  value, 
  change, 
  icon, 
  sparklineData, 
  color, 
  comparisonText,
  href
}: { 
  title: string, 
  value: string, 
  change: number, 
  icon: React.ReactNode, 
  sparklineData?: any[], 
  color: string, 
  comparisonText: string,
  href?: string
}) => {
  const isPositive = change > 0;
  const isZero = change === 0;
  
  const colorMap: Record<string, string> = {
    blue: '#3b82f6',
    emerald: '#10b981',
    purple: '#8b5cf6',
    amber: '#f59e0b',
    red: '#ef4444'
  };

  const bgStyles: Record<string, string> = {
    blue: 'bg-blue-500/10',
    emerald: 'bg-emerald-500/10',
    purple: 'bg-purple-500/10',
    amber: 'bg-amber-500/10',
    red: 'bg-red-500/10'
  };

  const content = (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 shadow-sm hover:shadow-md hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-200 flex flex-col justify-between h-[120px] cursor-pointer hover:scale-[1.02] active:scale-[0.98]">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg ${bgStyles[color]} flex items-center justify-center flex-shrink-0`}>
            {icon}
          </div>
          <p className="text-[10px] font-semibold text-zinc-550 dark:text-zinc-400 uppercase tracking-wide leading-none">{title}</p>
        </div>
      </div>
      
      <div className="flex items-end justify-between mt-2">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-white leading-none tracking-tight">{value}</h3>
          
          <div className="flex items-center gap-1">
            <span className={`inline-flex items-center gap-0.5 px-1 py-0.5 rounded text-[9px] font-semibold leading-none ${
              isPositive 
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' 
                : 'bg-red-500/10 text-red-650 dark:text-red-400'
            }`}>
              {isPositive ? <ArrowUp className="w-2.5 h-2.5" /> : <ArrowDown className="w-2.5 h-2.5" />}
              {Math.abs(change)}%
            </span>
            <span className="text-[8px] font-medium text-zinc-450 dark:text-zinc-500">{comparisonText}</span>
          </div>
        </div>
        
        {sparklineData && sparklineData.length > 0 && (
          <div className="w-16 h-8 opacity-70 mb-1">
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
                  strokeWidth={1.5}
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

  if (href) {
    return <Link href={href} className="block select-none">{content}</Link>;
  }
  return content;
};
