'use client';

import React, { useState, useEffect } from 'react';
import { Navigation } from '../../components/Navigation';
import { createExpense, getExpenses } from '../../services/expense.service';
import { PlusCircle, X, Printer, Calendar } from 'lucide-react';
import { PrintHeader } from '../../components/PrintHeader';
import { Card, Button, Input, Badge, TableContainer, TableHeader, TableBody, TableRow, TableHeaderCell, TableCell } from '../../components/ui';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  
  const [formData, setFormData] = useState({
    category: 'Feed',
    amount: '',
    paymentMethod: 'Cash',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  const loadExpenses = async () => {
    try {
      const res = await getExpenses();
      setExpenses(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createExpense({
        ...formData,
        amount: Number(formData.amount)
      });
      setShowModal(false);
      setFormData({
        category: 'Feed',
        amount: '',
        paymentMethod: 'Cash',
        description: '',
        date: new Date().toISOString().split('T')[0]
      });
      loadExpenses();
    } catch (err) {
      alert('Error recording expense');
    }
  };

  // Group expenses by category
  const categories = ['Feed', 'Electricity', 'Rent', 'Salary', 'Transport', 'Maintenance', 'Equipment', 'Other'];
  const colors = ['#f59e0b', '#3b82f6', '#10b981', '#7c3aed', '#ef4444', '#06b6d4', '#ec4899', '#64748b'];

  const categoryChartData = categories.map((cat, idx) => {
    const total = expenses
      .filter(e => e.category === cat)
      .reduce((sum, e) => sum + e.amount, 0);
    return { name: cat, value: total, color: colors[idx] };
  }).filter(d => d.value > 0);

  return (
    <Navigation>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-heading">Expense Register</h1>
            <p className="text-zinc-500 text-sm">Track feed costs, utilities, salary clearances, and dairy logistics</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => window.print()} className="gap-2 text-xs sm:text-sm">
              <Printer className="h-4 w-4" /> Print Statement
            </Button>
            <Button onClick={() => setShowModal(true)} variant="danger" className="gap-2 text-xs sm:text-sm">
              <PlusCircle className="h-4 w-4" /> Record Expense
            </Button>
          </div>
        </div>

        <PrintHeader />

        {/* Expenses analytics charts (Hidden in print) */}
        {expenses.length > 0 && categoryChartData.length > 0 && (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm print:hidden">
            <h3 className="text-xs font-bold text-zinc-550 dark:text-zinc-400 uppercase tracking-wider mb-4 font-heading">Expenses Breakdown by Category</h3>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#71717a' }} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `₹${val}`} tick={{ fontSize: 11, fill: '#71717a' }} />
                  <Tooltip cursor={{ fill: '#f4f4f5' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} formatter={(value: number) => `₹${value.toLocaleString()}`} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={45}>
                    {categoryChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Expense List Table */}
        <div className="hidden md:block">
          <TableContainer>
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Expense ID</TableHeaderCell>
                <TableHeaderCell>Date</TableHeaderCell>
                <TableHeaderCell>Category</TableHeaderCell>
                <TableHeaderCell>Method</TableHeaderCell>
                <TableHeaderCell>Description</TableHeaderCell>
                <TableHeaderCell className="text-right">Amount (₹)</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {expenses.map((e) => (
                <TableRow key={e._id}>
                  <TableCell className="font-mono text-xs font-semibold">{e.expenseId}</TableCell>
                  <TableCell>{new Date(e.date).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge variant={e.category === 'Feed' ? 'warning' : 'danger'}>
                      {e.category}
                    </Badge>
                  </TableCell>
                  <TableCell>{e.paymentMethod}</TableCell>
                  <TableCell className="text-zinc-555 max-w-xs truncate">{e.description}</TableCell>
                  <TableCell className="text-right font-bold text-red-600 font-mono">
                    ₹{e.amount.toLocaleString('en-IN')}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </TableContainer>
        </div>

        {/* Mobile List Layout */}
        <div className="grid grid-cols-1 gap-3 md:hidden print:hidden">
          {expenses.map((e) => (
            <Card key={e._id} className="p-4 space-y-3.5 select-none hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-white leading-tight font-heading">
                    {e.description || 'No Description'}
                  </h4>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-[10px] text-zinc-400 font-mono">{e.expenseId}</span>
                    <span className="text-[10px] text-zinc-400">{new Date(e.date).toLocaleDateString()}</span>
                  </div>
                </div>
                <span className="text-base font-bold text-red-600 font-mono">
                  ₹{e.amount.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs pt-2.5 border-t border-zinc-100 dark:border-zinc-800/60">
                <div className="flex gap-2 items-center">
                  <span className="text-zinc-450 dark:text-zinc-500">Category:</span>
                  <Badge variant={e.category === 'Feed' ? 'warning' : 'danger'}>
                    {e.category}
                  </Badge>
                </div>
                <span className="text-zinc-550 dark:text-zinc-400 text-xs">
                  Method: <strong>{e.paymentMethod}</strong>
                </span>
              </div>
            </Card>
          ))}
        </div>

        {/* Add Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/60 backdrop-blur-sm p-4">
            <Card className="max-w-md w-full p-6 relative">
              <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400">
                <X className="h-5 w-5" />
              </button>
              <h2 className="text-lg font-bold font-heading mb-4">Record Business Expense</h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-550 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Category</label>
                  <select 
                    value={formData.category} 
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 p-2.5 text-sm bg-white dark:bg-zinc-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all outline-none text-zinc-900 dark:text-white"
                  >
                    <option value="Feed">Feed</option>
                    <option value="Electricity">Electricity</option>
                    <option value="Rent">Rent</option>
                    <option value="Salary">Salary</option>
                    <option value="Transport">Transport</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Equipment">Equipment</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <Input 
                  label="Amount (₹)"
                  type="number" 
                  required 
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input 
                    label="Date"
                    type="date" 
                    required 
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                  />
                  <div>
                    <label className="block text-xs font-bold text-zinc-550 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Method</label>
                    <select 
                      value={formData.paymentMethod}
                      onChange={(e) => setFormData({...formData, paymentMethod: e.target.value})}
                      className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 p-2.5 text-sm bg-white dark:bg-zinc-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all outline-none text-zinc-900 dark:text-white"
                    >
                      <option value="Cash">Cash</option>
                      <option value="UPI">UPI</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <Input 
                  label="Description"
                  type="text" 
                  required 
                  placeholder="e.g. Purchased 5 bags cattle feed"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                />

                <div className="pt-2">
                  <Button type="submit" variant="danger" className="w-full py-2.5">
                    Confirm Expense Entry
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}
      </div>
    </Navigation>
  );
}
