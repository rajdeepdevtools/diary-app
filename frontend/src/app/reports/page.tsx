'use client';

import React, { useState } from 'react';
import { Navigation } from '../../components/Navigation';
import { getDailyReport, getProfitLossReport } from '../../services/report.service';
import { Calendar, ClipboardList, Printer, TrendingUp, BarChart3 } from 'lucide-react';
import { PrintHeader } from '../../components/PrintHeader';
import { Card, Button, Input, Badge, TableContainer, TableHeader, TableBody, TableRow, TableHeaderCell, TableCell } from '../../components/ui';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function ReportsPage() {
  const [dailyDate, setDailyDate] = useState(new Date().toISOString().split('T')[0]);
  const [dailyReport, setDailyReport] = useState<any>(null);
  
  const [plFrom, setPlFrom] = useState('');
  const [plTo, setPlTo] = useState('');
  const [profitLoss, setProfitLoss] = useState<any>(null);

  const fetchDaily = async () => {
    try {
      const res = await getDailyReport(dailyDate);
      setDailyReport(res.data);
    } catch (err) {
      alert('Error loading daily report');
    }
  };

  const fetchPL = async () => {
    try {
      const res = await getProfitLossReport(plFrom, plTo);
      setProfitLoss(res.data);
    } catch (err) {
      alert('Error loading Profit/Loss report');
    }
  };

  // Prepare chart data for P&L if available
  const getPLChartData = () => {
    if (!profitLoss) return [];
    return [
      { name: 'Milk Sales', amount: profitLoss.milkSalesValue, fill: '#3b82f6' },
      { name: 'Collections', amount: profitLoss.cashCollected, fill: '#10b981' },
      { name: 'Expenses', amount: profitLoss.expensesPaid, fill: '#ef4444' },
      { name: 'Net Profit', amount: profitLoss.netAccountingProfit, fill: '#8b5cf6' }
    ];
  };

  return (
    <Navigation>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-heading">Report Center</h1>
            <p className="text-zinc-500 text-sm">Run daily summaries, custom profit/loss reports, and audit statements</p>
          </div>
          {(dailyReport || profitLoss) && (
            <Button variant="secondary" onClick={() => window.print()} className="gap-2 text-xs sm:text-sm">
              <Printer className="h-4 w-4" /> Print Report
            </Button>
          )}
        </div>

        <PrintHeader />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print:hidden">
          {/* Daily Summary */}
          <Card className="space-y-4">
            <div className="flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h3 className="text-base font-bold font-heading">Daily Business Summary</h3>
            </div>
            
            <div className="flex gap-2">
              <div className="flex-1">
                <Input 
                  type="date" 
                  value={dailyDate}
                  onChange={(e) => setDailyDate(e.target.value)}
                />
              </div>
              <div className="flex items-end">
                <Button onClick={fetchDaily} className="py-2.5">
                  Generate
                </Button>
              </div>
            </div>

            {dailyReport && (
              <div className="bg-zinc-50 dark:bg-zinc-800/40 p-4 rounded-xl space-y-3 text-sm border border-zinc-150 dark:border-zinc-800">
                <p className="font-bold text-zinc-900 dark:text-zinc-50 border-b border-zinc-200 dark:border-zinc-700 pb-1.5 font-mono">Summary for {dailyReport.date}</p>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Cow Milk Collected:</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100 font-mono">{dailyReport.totalCowQuantity} L</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Buffalo Milk Collected:</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100 font-mono">{dailyReport.totalBuffaloQuantity} L</span>
                  </div>
                  <div className="flex justify-between border-t border-zinc-200/50 dark:border-zinc-700/50 pt-2">
                    <span className="text-zinc-550">Total Milk Value:</span>
                    <span className="font-bold text-blue-650 font-mono">₹{dailyReport.totalSalesValue.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-550">Payments Received:</span>
                    <span className="font-bold text-emerald-600 font-mono">₹{dailyReport.totalPaymentsReceived.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-550">Expenses Paid:</span>
                    <span className="font-bold text-red-650 font-mono">₹{dailyReport.totalExpensesPaid.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            )}
          </Card>

          {/* Profit & Loss Statement */}
          <Card className="space-y-4">
            <div className="flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <ClipboardList className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              <h3 className="text-base font-bold font-heading">Profit & Loss Statement</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Input 
                type="date" 
                value={plFrom}
                onChange={(e) => setPlFrom(e.target.value)}
                label="From"
              />
              <Input 
                type="date" 
                value={plTo}
                onChange={(e) => setPlTo(e.target.value)}
                label="To"
              />
            </div>
            <Button onClick={fetchPL} className="w-full bg-purple-650 hover:bg-purple-700 text-white py-2.5 font-bold">
              Generate Statement
            </Button>

            {profitLoss && (
              <div className="bg-zinc-50 dark:bg-zinc-800/40 p-4 rounded-xl space-y-3 text-sm border border-zinc-150 dark:border-zinc-800">
                <p className="font-bold text-zinc-900 dark:text-zinc-50 border-b border-zinc-200 dark:border-zinc-700 pb-1.5 font-mono">
                  Statement Period Summary
                </p>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Gross Milk Sales Value:</span>
                    <span className="font-bold text-blue-650 font-mono">₹{profitLoss.milkSalesValue.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Cash Collections:</span>
                    <span className="font-bold text-emerald-600 font-mono">₹{profitLoss.cashCollected.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Operating Expenses:</span>
                    <span className="font-bold text-red-650 font-mono">₹{profitLoss.expensesPaid.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between border-t border-zinc-200/55 dark:border-zinc-700/55 pt-2">
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">Accounting Profit:</span>
                    <span className="font-black text-green-700 font-mono">₹{profitLoss.netAccountingProfit.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* P&L Visual chart (Hidden in print) */}
        {profitLoss && (
          <Card className="p-5 print:hidden">
            <h3 className="text-xs font-bold text-zinc-550 dark:text-zinc-400 uppercase tracking-wider mb-4 font-heading">P&L Comparison</h3>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={getPLChartData()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#71717a' }} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `₹${val}`} tick={{ fontSize: 11, fill: '#71717a' }} />
                  <Tooltip cursor={{ fill: '#f4f4f5' }} formatter={(val: number) => `₹${val.toLocaleString()}`} />
                  <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={45}>
                    {getPLChartData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        )}

        {/* PRINT ONLY RENDERING (shows when printing dailyReport or profitLoss) */}
        {(dailyReport || profitLoss) && (
          <div className="hidden print:block space-y-6">
            {dailyReport && (
              <div className="border border-zinc-900 p-6 rounded-xl space-y-4">
                <h2 className="text-xl font-bold border-b pb-2">Daily Summary Statement ({dailyReport.date})</h2>
                <div className="grid grid-cols-2 gap-4 text-sm font-mono">
                  <p>Total Cow Quantity: {dailyReport.totalCowQuantity} L</p>
                  <p>Total Buffalo Quantity: {dailyReport.totalBuffaloQuantity} L</p>
                  <p>Gross Sales Value: ₹{dailyReport.totalSalesValue.toLocaleString('en-IN')}</p>
                  <p>Payments Received: ₹{dailyReport.totalPaymentsReceived.toLocaleString('en-IN')}</p>
                  <p>Expenses Paid: ₹{dailyReport.totalExpensesPaid.toLocaleString('en-IN')}</p>
                </div>
              </div>
            )}

            {profitLoss && (
              <div className="border border-zinc-900 p-6 rounded-xl space-y-4">
                <h2 className="text-xl font-bold border-b pb-2">Profit & Loss Statement ({plFrom} to {plTo})</h2>
                <div className="grid grid-cols-2 gap-4 text-sm font-mono">
                  <p>Gross Milk Sales Value: ₹{profitLoss.milkSalesValue.toLocaleString('en-IN')}</p>
                  <p>Cash Collections: ₹{profitLoss.cashCollected.toLocaleString('en-IN')}</p>
                  <p>Operating Expenses: ₹{profitLoss.expensesPaid.toLocaleString('en-IN')}</p>
                  <p className="text-green-700 font-bold">Accounting Profit: ₹{profitLoss.netAccountingProfit.toLocaleString('en-IN')}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Navigation>
  );
}
