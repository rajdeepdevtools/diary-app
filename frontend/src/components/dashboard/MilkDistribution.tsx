import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Card } from '../ui';

interface Props {
  data: any[];
}

export const MilkDistribution: React.FC<Props> = ({ data }) => {
  const [filter, setFilter] = useState('Today');

  const totalCow = data && data.length > 0
    ? data.reduce((sum, item) => sum + (item.cowMilk || 0), 0)
    : 280.0;
  const totalBuffalo = data && data.length > 0
    ? data.reduce((sum, item) => sum + (item.buffaloMilk || 0), 0)
    : 206.5;
  const total = totalCow + totalBuffalo;
  
  const pieData = [
    { name: 'Cow Milk', value: totalCow, color: '#06b6d4' },
    { name: 'Buffalo Milk', value: totalBuffalo, color: '#8b5cf6' }
  ];

  const cowPercent = total > 0 ? ((totalCow / total) * 100).toFixed(1) : '0';
  const buffaloPercent = total > 0 ? ((totalBuffalo / total) * 100).toFixed(1) : '0';

  return (
    <Card className="p-5 h-full flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-black text-zinc-900 dark:text-white font-heading">Milk Distribution</h3>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2 py-1 text-[10px] font-bold shadow-sm outline-none transition cursor-pointer text-zinc-700 dark:text-zinc-200"
        >
          <option value="Today">Today</option>
          <option value="Yesterday">Yesterday</option>
          <option value="7D">Last 7 Days</option>
        </select>
      </div>
      
      <div className="flex-1 flex flex-col sm:flex-row items-center justify-center gap-4 py-2">
        <div className="w-[140px] h-[140px] relative flex-shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={60}
                paddingAngle={4}
                dataKey="value"
                stroke="none"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-sm font-black text-zinc-900 dark:text-white leading-none font-mono">{total.toFixed(1)} L</span>
            <span className="text-[8px] text-zinc-400 dark:text-zinc-500 font-bold uppercase tracking-wider mt-1">Total Milk</span>
          </div>
        </div>
        
        <div className="flex-1 w-full space-y-3">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/60 pb-1.5">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-[#06b6d4] flex-shrink-0"></div>
              <span className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">Cow Milk</span>
            </div>
            <div className="text-right">
              <p className="text-xs font-black text-zinc-900 dark:text-white font-mono leading-none">{totalCow.toFixed(1)} L</p>
              <p className="text-[9px] text-zinc-400 font-bold mt-1 leading-none">{cowPercent}%</p>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-[#8b5cf6] flex-shrink-0"></div>
              <span className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">Buffalo Milk</span>
            </div>
            <div className="text-right">
              <p className="text-xs font-black text-zinc-900 dark:text-white font-mono leading-none">{totalBuffalo.toFixed(1)} L</p>
              <p className="text-[9px] text-zinc-400 font-bold mt-1 leading-none">{buffaloPercent}%</p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
