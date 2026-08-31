import React from 'react';
import Link from 'next/link';

interface Customer {
  _id: string;
  name: string;
  customerId: string;
  outstandingBalance: number;
  phone?: string;
  updatedAt: string;
}

interface Props {
  customers: Customer[];
}

export const OutstandingCustomers: React.FC<Props> = ({ customers }) => {
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full">
      <div className="p-6 border-b border-zinc-100 dark:border-zinc-800/50 flex items-center justify-between">
        <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Outstanding Customers</h3>
        <Link href="/customers" className="text-xs font-semibold text-blue-600 hover:text-blue-700">View All</Link>
      </div>
      
      <div className="flex-1 overflow-x-auto">
        {customers && customers.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50/50 dark:bg-zinc-900/50 text-[11px] uppercase tracking-wider font-semibold text-zinc-500">
                <th className="px-6 py-3 border-b border-zinc-200 dark:border-zinc-800">Customer</th>
                <th className="px-6 py-3 border-b border-zinc-200 dark:border-zinc-800 text-right">Outstanding</th>
                <th className="px-6 py-3 border-b border-zinc-200 dark:border-zinc-800 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {customers.map((c) => (
                <tr key={c._id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                  <td className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800/50">
                    <div className="font-medium text-zinc-900 dark:text-white">{c.name}</div>
                    <div className="text-xs text-zinc-500">{c.customerId}</div>
                  </td>
                  <td className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800/50 text-right">
                    <div className="font-bold text-red-600">₹{c.outstandingBalance.toLocaleString('en-IN')}</div>
                    <div className="text-xs text-zinc-400">
                      Last up: {new Date(c.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                    </div>
                  </td>
                  <td className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800/50 text-center">
                    <Link href={`/ledger?customerId=${c._id}`} className="inline-flex items-center justify-center px-3 py-1.5 rounded-md bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 text-xs font-semibold transition-colors">
                      Ledger
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="flex items-center justify-center h-48 text-zinc-500 text-sm">
            No outstanding balances.
          </div>
        )}
      </div>
    </div>
  );
};
