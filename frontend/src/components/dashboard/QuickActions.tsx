import React from 'react';
import Link from 'next/link';
import { Users, Milk, Banknote, FileSpreadsheet, TrendingUp } from 'lucide-react';

export const QuickActions: React.FC = () => {
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-2 rounded-xl shadow-sm mb-8 flex flex-nowrap overflow-x-auto gap-2 scrollbar-hide">
      
      <Link href="/milk" className="flex-shrink-0 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors shadow-sm">
        <Milk className="h-4 w-4" /> Add Milk Entry
      </Link>

      <Link href="/payments" className="flex-shrink-0 flex items-center gap-2 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800/50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors border border-zinc-200 dark:border-zinc-700">
        <Banknote className="h-4 w-4" /> Record Payment
      </Link>

      <Link href="/customers" className="flex-shrink-0 flex items-center gap-2 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800/50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors border border-zinc-200 dark:border-zinc-700">
        <Users className="h-4 w-4" /> Add Customer
      </Link>

      <Link href="/invoices" className="flex-shrink-0 flex items-center gap-2 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800/50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors border border-zinc-200 dark:border-zinc-700">
        <FileSpreadsheet className="h-4 w-4" /> Create Invoice
      </Link>

      <Link href="/expenses" className="flex-shrink-0 flex items-center gap-2 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800/50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors border border-zinc-200 dark:border-zinc-700">
        <TrendingUp className="h-4 w-4" /> Add Expense
      </Link>

    </div>
  );
};
