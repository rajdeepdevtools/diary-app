import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface Props {
  data: any[];
}

export const MilkDistribution: React.FC<Props> = ({ data }) => {
  const totalCow = data.reduce((sum, item) => sum + item.cowMilk, 0);
  const totalBuffalo = data.reduce((sum, item) => sum + item.buffaloMilk, 0);
  const total = totalCow + totalBuffalo;
  
  const pieData = [
    { name: 'Cow Milk', value: totalCow, color: '#3b82f6' },
    { name: 'Buffalo Milk', value: totalBuffalo, color: '#10b981' }
  ];

  const cowPercent = total > 0 ? ((totalCow / total) * 100).toFixed(1) : '0';
  const buffaloPercent = total > 0 ? ((totalBuffalo / total) * 100).toFixed(1) : '0';

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm flex flex-col h-full">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Milk Distribution</h3>
      </div>
      
      {total > 0 ? (
        <>
          <div className="flex-1 relative min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => `${value.toFixed(1)} L`}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold text-zinc-900 dark:text-white">{total.toFixed(1)}</span>
              <span className="text-xs text-zinc-500">Total (L)</span>
            </div>
          </div>
          
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Cow</span>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-zinc-900 dark:text-white">{totalCow.toFixed(1)} L</p>
                <p className="text-xs text-zinc-500">{cowPercent}%</p>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Buffalo</span>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-zinc-900 dark:text-white">{totalBuffalo.toFixed(1)} L</p>
                <p className="text-xs text-zinc-500">{buffaloPercent}%</p>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center text-zinc-400 text-sm">
          No data for selected period
        </div>
      )}
    </div>
  );
};
