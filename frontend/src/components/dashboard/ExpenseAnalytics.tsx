import React from 'react';
import Link from 'next/link';
import { Card } from '../ui';

interface ExpenseCategory {
  category: string;
  amount: number;
}

interface Props {
  expenses: ExpenseCategory[];
}

export const ExpenseAnalytics: React.FC<Props> = ({ expenses }) => {
  const defaultExpenses = [
    { category: 'Transport', amount: 5200, color: 'bg-orange-500' },
    { category: 'Electricity', amount: 3800, color: 'bg-yellow-500' },
    { category: 'Food', amount: 4500, color: 'bg-emerald-500' },
    { category: 'Packaging', amount: 2560, color: 'bg-blue-500' },
    { category: 'Other', amount: 2390, color: 'bg-zinc-500' }
  ];

  const colorMapping: Record<string, string> = {
    'Feed': 'bg-emerald-500',
    'Electricity': 'bg-yellow-500',
    'Rent': 'bg-purple-500',
    'Salary': 'bg-blue-500',
    'Transport': 'bg-orange-500',
    'Maintenance': 'bg-teal-500',
    'Equipment': 'bg-indigo-500',
    'Other': 'bg-zinc-500'
  };

  const list = expenses && expenses.length > 0
    ? expenses.map(e => ({
        category: e.category,
        amount: e.amount,
        color: colorMapping[e.category] || 'bg-blue-500'
      }))
    : defaultExpenses;

  const total = list.reduce((sum, item) => sum + item.amount, 0);

  return (
    <Card className="p-5 h-full flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-zinc-900 dark:text-white font-heading">Expenses This Month</h3>
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-white tracking-tight mt-1 font-mono">₹{total.toLocaleString('en-IN')}</h2>
          <p className="text-[9px] text-zinc-400 dark:text-zinc-500 font-medium uppercase mt-0.5">Total Expenses</p>
        </div>
        <Link href="/expenses" className="text-xs font-semibold text-blue-650 hover:text-blue-750">View Details</Link>
      </div>

      <div className="flex-grow space-y-3.5 mt-2">
        {list.map((exp, idx) => {
          const percentage = total > 0 ? Math.round((exp.amount / total) * 100) : 0;
          return (
            <div key={idx} className="space-y-1">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-zinc-500 dark:text-zinc-450">{exp.category}</span>
                <div className="flex items-center gap-2">
                  <span className="text-zinc-900 dark:text-white font-mono">₹{exp.amount.toLocaleString('en-IN')}</span>
                  <span className="text-[10px] text-zinc-405 dark:text-zinc-550 font-mono w-6 text-right">{percentage}%</span>
                </div>
              </div>
              <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                <div 
                  className={`${exp.color} h-1.5 rounded-full`} 
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
