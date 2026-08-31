import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card } from '../ui';

interface Props {
  data: any[];
}

export const MilkCollectionChart: React.FC<Props> = ({ data }) => {
  const [activeRange, setActiveRange] = useState('7D');

  const defaultData = [
    { date: '25 Aug', cowMilk: 280, buffaloMilk: 200, totalMilk: 480 },
    { date: '26 Aug', cowMilk: 310, buffaloMilk: 215, totalMilk: 525 },
    { date: '27 Aug', cowMilk: 290, buffaloMilk: 190, totalMilk: 480 },
    { date: '28 Aug', cowMilk: 270, buffaloMilk: 220, totalMilk: 490 },
    { date: '29 Aug', cowMilk: 320, buffaloMilk: 230, totalMilk: 550 },
    { date: '30 Aug', cowMilk: 280, buffaloMilk: 200, totalMilk: 480 },
    { date: '31 Aug', cowMilk: 280, buffaloMilk: 206.5, totalMilk: 486.5 },
  ];

  const chartData = data && data.length > 0
    ? data.map(item => ({
        date: item.date,
        cowMilk: item.cowMilk || 0,
        buffaloMilk: item.buffaloMilk || 0,
        totalMilk: (item.cowMilk || 0) + (item.buffaloMilk || 0)
      }))
    : defaultData;

  const ranges = ['7D', '30D', '90D', '1Y'];

  return (
    <Card className="p-5 h-full flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-black text-zinc-900 dark:text-white font-heading">Milk Collection Trend</h3>
          <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-semibold uppercase mt-0.5">Daily collection (Litres)</p>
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
          <LineChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" className="dark:stroke-zinc-800" />
            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#71717a' }} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#71717a' }} />
            <Tooltip 
              contentStyle={{ borderRadius: '12px', border: '1px solid #e4e4e7', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)', backgroundColor: 'rgba(255,255,255,0.95)' }}
              itemStyle={{ fontSize: '11px', fontWeight: 600 }}
              labelStyle={{ fontSize: '10px', color: '#71717a', marginBottom: '4px' }}
            />
            <Line type="monotone" dataKey="totalMilk" name="Total (L)" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 3, strokeWidth: 1.5 }} />
            <Line type="monotone" dataKey="cowMilk" name="Cow (L)" stroke="#0ea5e9" strokeWidth={2} dot={{ r: 2.5 }} />
            <Line type="monotone" dataKey="buffaloMilk" name="Buffalo (L)" stroke="#10b981" strokeWidth={2} dot={{ r: 2.5 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-4 mt-3 text-[10px] font-bold">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-blue-600"></div>
          <span className="text-zinc-600 dark:text-zinc-400">Total</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-blue-400"></div>
          <span className="text-zinc-600 dark:text-zinc-400">Cow</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
          <span className="text-zinc-600 dark:text-zinc-400">Buffalo</span>
        </div>
      </div>
    </Card>
  );
};
