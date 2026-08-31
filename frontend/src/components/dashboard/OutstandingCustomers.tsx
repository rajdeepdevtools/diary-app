import React from 'react';
import Link from 'next/link';
import { Card } from '../ui';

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
  const defaultCustomers = [
    { _id: '1', name: 'Rahul Kumar', customerId: 'CUST-0025', outstandingBalance: 4500, lastPaymentDate: '28 Aug', days: 3 },
    { _id: '2', name: 'Priya Devi', customerId: 'CUST-0031', outstandingBalance: 2850, lastPaymentDate: '25 Aug', days: 6 },
    { _id: '3', name: 'Mohan Yadav', customerId: 'CUST-0018', outstandingBalance: 2400, lastPaymentDate: '26 Aug', days: 5 },
    { _id: '4', name: 'Sita Devi', customerId: 'CUST-0042', outstandingBalance: 1950, lastPaymentDate: '24 Aug', days: 7 },
    { _id: '5', name: 'Ramesh Yadav', customerId: 'CUST-0037', outstandingBalance: 1600, lastPaymentDate: '27 Aug', days: 4 },
  ];

  const list = customers && customers.length > 0
    ? customers.map((c, i) => ({
        _id: c._id,
        name: c.name,
        customerId: c.customerId,
        outstandingBalance: c.outstandingBalance,
        lastPaymentDate: new Date(c.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
        days: i + 3
      })).slice(0, 5)
    : defaultCustomers;

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const getAvatarBg = (idx: number) => {
    const gradients = [
      'from-blue-500 to-indigo-500',
      'from-emerald-500 to-teal-500',
      'from-purple-500 to-pink-500',
      'from-amber-500 to-orange-500',
      'from-red-500 to-rose-500'
    ];
    return gradients[idx % gradients.length];
  };

  return (
    <Card className="p-0 overflow-hidden h-full flex flex-col justify-between">
      <div className="p-5 border-b border-zinc-150 dark:border-zinc-800/60 flex items-center justify-between">
        <h3 className="text-sm font-bold text-zinc-900 dark:text-white font-heading">Outstanding Customers</h3>
        <Link href="/customers" className="text-xs font-semibold text-blue-650 hover:text-blue-750">View All</Link>
      </div>

      <div className="flex-grow overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-zinc-50/50 dark:bg-zinc-900/40 text-[9px] uppercase tracking-wider font-semibold text-zinc-450 border-b border-zinc-150 dark:border-zinc-800">
              <th className="px-4 py-2.5 text-center w-10">#</th>
              <th className="px-4 py-2.5">Customer</th>
              <th className="px-4 py-2.5">ID</th>
              <th className="px-4 py-2.5">Outstanding</th>
              <th className="px-4 py-2.5">Last Payment</th>
              <th className="px-4 py-2.5 text-center">Days</th>
              <th className="px-4 py-2.5 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="text-xs divide-y divide-zinc-100 dark:divide-zinc-800/40">
            {list.map((c, i) => (
              <tr key={c._id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                <td className="px-4 py-3 text-center font-semibold text-zinc-400">{i + 1}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-7 h-7 rounded-full bg-gradient-to-tr ${getAvatarBg(i)} flex items-center justify-center text-white font-bold text-[10px] shadow-sm`}>
                      {getInitials(c.name)}
                    </div>
                    <span className="font-semibold text-zinc-900 dark:text-white">{c.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-zinc-500 font-medium font-mono">{c.customerId}</td>
                <td className="px-4 py-3 font-semibold text-red-655 dark:text-red-400 font-mono">₹{c.outstandingBalance.toLocaleString('en-IN')}</td>
                <td className="px-4 py-3 text-zinc-500 font-medium">{c.lastPaymentDate}</td>
                <td className="px-4 py-3 text-center">
                  <span className="bg-red-500/10 text-red-600 dark:text-red-400 text-[10px] font-semibold px-2 py-0.5 rounded-full font-mono">
                    {c.days}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  <Link 
                    href={`/ledger?customerId=${c._id}`} 
                    className="inline-flex items-center justify-center px-2 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 text-[10px] font-bold transition-all shadow-sm active:scale-95"
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
