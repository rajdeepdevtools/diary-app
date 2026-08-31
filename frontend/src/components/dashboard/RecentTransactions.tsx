import React from 'react';
import { Milk, Banknote, TrendingUp } from 'lucide-react';

interface Transaction {
  id: string;
  type: string;
  description: string;
  person: string;
  date: string;
  createdAt: string;
  amount: number;
  status: string;
}

interface Props {
  transactions: Transaction[];
}

export const RecentTransactions: React.FC<Props> = ({ transactions }) => {
  
  const getIcon = (type: string) => {
    switch (type) {
      case 'Milk': return <Milk className="w-4 h-4 text-blue-600" />;
      case 'Payment': return <Banknote className="w-4 h-4 text-emerald-600" />;
      case 'Expense': return <TrendingUp className="w-4 h-4 text-red-600" />;
      default: return null;
    }
  };

  const getIconBg = (type: string) => {
    switch (type) {
      case 'Milk': return 'bg-blue-100 dark:bg-blue-900/30';
      case 'Payment': return 'bg-emerald-100 dark:bg-emerald-900/30';
      case 'Expense': return 'bg-red-100 dark:bg-red-900/30';
      default: return 'bg-zinc-100 dark:bg-zinc-800';
    }
  };

  const formatTime = (dateStr: string) => {
    const d = new Date(dateStr);
    const today = new Date();
    
    const isToday = d.getDate() === today.getDate() && 
                    d.getMonth() === today.getMonth() && 
                    d.getFullYear() === today.getFullYear();
                    
    const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    
    if (isToday) return `Today, ${time}`;
    return `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${time}`;
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full">
      <div className="p-6 border-b border-zinc-100 dark:border-zinc-800/50 flex items-center justify-between">
        <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Recent Transactions</h3>
      </div>
      
      <div className="flex-1 overflow-y-auto max-h-[400px]">
        {transactions && transactions.length > 0 ? (
          <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/50">
            {transactions.map((tx) => (
              <li key={tx.id} className="p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getIconBg(tx.type)}`}>
                    {getIcon(tx.type)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-white leading-none mb-1">
                      {tx.type === 'Milk' ? 'Milk Collection' : tx.type === 'Payment' ? 'Payment Received' : `Expense: ${tx.description}`}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {tx.person} &bull; {formatTime(tx.createdAt)}
                    </p>
                  </div>
                </div>
                <div className={`text-sm font-bold ${tx.amount > 0 ? 'text-emerald-600' : 'text-zinc-900 dark:text-white'}`}>
                  {tx.amount > 0 ? '+' : ''}₹{Math.abs(tx.amount).toLocaleString('en-IN')}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex items-center justify-center h-48 text-zinc-500 text-sm">
            No recent transactions.
          </div>
        )}
      </div>
    </div>
  );
};
