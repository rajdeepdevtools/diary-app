import React from 'react';
import { TrendingDown } from 'lucide-react';

interface ExpenseCategory {
  category: string;
  amount: number;
}

interface Props {
  expenses: ExpenseCategory[];
}

export const ExpenseAnalytics: React.FC<Props> = ({ expenses }) => {
  const total = expenses?.reduce((sum, item) => sum + item.amount, 0) || 0;
  
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Expenses</h3>
          <p className="text-sm text-zinc-500">For selected period</p>
        </div>
        <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-xl">
          <TrendingDown className="w-5 h-5 text-red-600 dark:text-red-400" />
        </div>
      </div>
      
      <div className="mb-6">
        <h2 className="text-3xl font-black text-zinc-900 dark:text-white tracking-tight">₹{total.toLocaleString('en-IN')}</h2>
      </div>

      <div className="flex-1 space-y-4">
        {expenses && expenses.length > 0 ? (
          expenses.map((exp, idx) => {
            const percentage = total > 0 ? (exp.amount / total) * 100 : 0;
            return (
              <div key={idx}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">{exp.category}</span>
                  <span className="font-bold text-zinc-900 dark:text-white">₹{exp.amount.toLocaleString('en-IN')}</span>
                </div>
                <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-red-500 h-2 rounded-full" 
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-zinc-500 text-sm py-4">No expenses recorded for this period.</div>
        )}
      </div>
    </div>
  );
};
