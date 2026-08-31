import React, { useState } from 'react';
import Link from 'next/link';
import { Milk, CreditCard, TrendingUp, FileText, CheckCircle2 } from 'lucide-react';
import { Card } from '../ui';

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
  const [activeTab, setActiveTab] = useState('All');

  const defaultTransactions = [
    { id: '1', type: 'Milk', description: 'Milk Collection', person: 'Rahul Kumar', timeStr: 'Today, 10:42 AM', amount: 225 },
    { id: '2', type: 'Payment', description: 'Payment Received', person: 'Priya Devi', timeStr: 'Today, 09:30 AM', amount: 1500 },
    { id: '3', type: 'Expense', description: 'Feed Purchase', person: 'Transport', timeStr: 'Today, 08:15 AM', amount: -800 },
    { id: '4', type: 'Milk', description: 'Milk Collection', person: 'Mohan Yadav', timeStr: 'Today, 07:45 AM', amount: 360 },
    { id: '5', type: 'Invoice', description: 'Invoice Created', person: 'Sita Devi', timeStr: 'Today, 07:20 AM', amount: 1200 },
  ];

  const list = transactions && transactions.length > 0
    ? transactions.map(tx => {
        const d = new Date(tx.createdAt);
        const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        const isToday = d.toDateString() === new Date().toDateString();
        const dateFormatted = isToday 
          ? `Today, ${time}` 
          : `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${time}`;

        return {
          id: tx.id,
          type: tx.type,
          description: tx.type === 'Milk' ? 'Milk Collection' : tx.type === 'Payment' ? 'Payment Received' : tx.type === 'Invoice' ? 'Invoice Created' : tx.description,
          person: tx.person,
          timeStr: dateFormatted,
          amount: tx.amount
        };
      })
    : defaultTransactions;

  const tabs = ['All', 'Milk', 'Payments', 'Expenses', 'Invoices'];

  const filteredList = list.filter(item => {
    if (activeTab === 'All') return true;
    if (activeTab === 'Milk') return item.type === 'Milk';
    if (activeTab === 'Payments') return item.type === 'Payment';
    if (activeTab === 'Expenses') return item.type === 'Expense';
    if (activeTab === 'Invoices') return item.type === 'Invoice';
    return true;
  });

  const getIcon = (type: string) => {
    switch (type) {
      case 'Milk': return <Milk className="w-4 h-4 text-blue-600" />;
      case 'Payment': return <CreditCard className="w-4 h-4 text-emerald-600" />;
      case 'Expense': return <TrendingUp className="w-4 h-4 text-red-655" />;
      case 'Invoice': return <FileText className="w-4 h-4 text-purple-600" />;
      default: return <FileText className="w-4 h-4 text-zinc-650" />;
    }
  };

  const getIconBg = (type: string) => {
    switch (type) {
      case 'Milk': return 'bg-blue-500/10';
      case 'Payment': return 'bg-emerald-500/10';
      case 'Expense': return 'bg-red-500/10';
      case 'Invoice': return 'bg-purple-500/10';
      default: return 'bg-zinc-100';
    }
  };

  return (
    <Card className="p-0 overflow-hidden h-full flex flex-col justify-between">
      <div className="p-5 border-b border-zinc-150 dark:border-zinc-800/60 flex items-center justify-between">
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white font-heading">Recent Transactions</h3>
        <Link href="/ledger" className="text-xs font-semibold text-blue-650 hover:text-blue-750">View All</Link>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-zinc-100 dark:border-zinc-800/40 px-4 py-1.5 gap-1.5 bg-zinc-50/50 dark:bg-zinc-900/30 overflow-x-auto scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wide transition-all ${
              activeTab === tab
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-zinc-500 hover:bg-zinc-150 dark:text-zinc-400 dark:hover:bg-zinc-850'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-grow overflow-y-auto max-h-[280px] divide-y divide-zinc-100 dark:divide-zinc-800/40">
        {filteredList.length > 0 ? (
          filteredList.map((tx) => (
            <div key={tx.id} className="p-3.5 flex items-center justify-between hover:bg-zinc-50/40 dark:hover:bg-zinc-800/20 transition-colors">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${getIconBg(tx.type)}`}>
                  {getIcon(tx.type)}
                </div>
                <div>
                  <p className="text-xs font-semibold text-zinc-900 dark:text-white leading-none mb-1">
                    {tx.description}
                  </p>
                  <p className="text-[10px] text-zinc-450 dark:text-zinc-500 font-medium">
                    {tx.person} &bull; {tx.timeStr}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs font-semibold font-mono ${
                  tx.amount > 0 
                    ? 'text-emerald-600 dark:text-emerald-450' 
                    : 'text-red-655 dark:text-red-400'
                }`}>
                  {tx.amount > 0 ? '+' : ''}₹{Math.abs(tx.amount).toLocaleString('en-IN')}
                </span>
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
              </div>
            </div>
          ))
        ) : (
          <div className="flex items-center justify-center h-48 text-zinc-450 text-xs">
            No transactions found in this category.
          </div>
        )}
      </div>
    </Card>
  );
};
