import React, { useState } from 'react';
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card } from '../ui';

interface Props {
  data: any[];
}

export const RevenueChart: React.FC<Props> = ({ data }) => {
  const [activeRange, setActiveRange] = useState('7D');

  const defaultData = [
    { date: '25 Aug', revenue: 18000, payments: 14000, outstanding: 4000 },
    { date: '26 Aug', revenue: 22000, payments: 18000, outstanding: 4000 },
    { date: '27 Aug', revenue: 20000, payments: 15000, outstanding: 5000 },
    { date: '28 Aug', revenue: 19000, payments: 16000, outstanding: 3000 },
    { date: '29 Aug', revenue: 26000, payments: 22000, outstanding: 4000 },
    { date: '30 Aug', revenue: 22000, payments: 19000, outstanding: 3000 },
    { date: '31 Aug', revenue: 24650, payments: 20500, outstanding: 4150 },
  ];

  const chartData = data && data.length > 0
    ? data.map(item => ({
        date: item.date,
        revenue: item.revenue || 0,
        payments: item.payments || 0,
        outstanding: Math.max(0, (item.revenue || 0) - (item.payments || 0))
      }))
    : defaultData;

  const ranges = ['7D', '30D', '90D', '1Y'];

  return (
    <Card className="p-5 h-full flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-black text-zinc-900 dark:text-white font-heading">Revenue & Collection</h3>
          <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-semibold uppercase mt-0.5">Value vs Payments</p>
        </div>
        <div className="flex bg-zinc-50 dark:bg-zinc-800 p-0.5 rounded-lg border border-zinc-200 dark:border-zinc-700">
          {ranges.map((r) => (
            <button
              key={r}
              onClick={() => setActiveRange(r)}
              className={`px-2.5 py-1 text-[10px] font-bold rounded ${
                activeRange === r
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[220px] w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" className="dark:stroke-zinc-800" />
            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#71717a' }} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#71717a' }} tickFormatter={(val) => `₹${val/1000}k`} />
            <Tooltip 
              formatter={(value) => `₹${value}`}
              contentStyle={{ borderRadius: '12px', border: '1px solid #e4e4e7', backgroundColor: 'rgba(255,255,255,0.95)' }}
              itemStyle={{ fontSize: '11px', fontWeight: 600 }}
              labelStyle={{ fontSize: '10px', color: '#71717a', marginBottom: '4px' }}
            />
            <Bar dataKey="revenue" name="Milk Value" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={20} />
            <Bar dataKey="payments" name="Payments" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={20} />
            <Line type="monotone" dataKey="outstanding" name="Outstanding" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-4 mt-3 text-[10px] font-bold">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded bg-blue-500"></div>
          <span className="text-zinc-600 dark:text-zinc-400">Milk Value</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded bg-emerald-500"></div>
          <span className="text-zinc-600 dark:text-zinc-400">Payments</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500"></div>
          <span className="text-zinc-600 dark:text-zinc-400">Outstanding</span>
        </div>
      </div>
    </Card>
  );
};
