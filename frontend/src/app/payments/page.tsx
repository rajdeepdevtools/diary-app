'use client';

import React, { useState, useEffect } from 'react';
import { Navigation } from '../../components/Navigation';
import { getCustomers } from '../../services/customer.service';
import { createPayment, getPayments } from '../../services/payment.service';
import { PlusCircle, X, Printer, Calendar } from 'lucide-react';
import { PrintHeader } from '../../components/PrintHeader';
import { Card, Button, Input, Badge, TableContainer, TableHeader, TableBody, TableRow, TableHeaderCell, TableCell } from '../../components/ui';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function PaymentsPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  
  const [formData, setFormData] = useState({
    customerId: '',
    amount: '',
    paymentMethod: 'Cash',
    transactionRef: '',
    notes: '',
    date: new Date().toISOString().split('T')[0]
  });

  const loadData = async () => {
    try {
      const customersRes = await getCustomers();
      const paymentsRes = await getPayments();
      setCustomers(customersRes.data);
      setPayments(paymentsRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createPayment({
        ...formData,
        amount: Number(formData.amount)
      });
      setShowAddModal(false);
      setFormData({
        customerId: '',
        amount: '',
        paymentMethod: 'Cash',
        transactionRef: '',
        notes: '',
        date: new Date().toISOString().split('T')[0]
      });
      loadData();
    } catch (err) {
      alert('Error recording payment');
    }
  };

  const paymentMethodsData = [
    { name: 'Cash', value: payments.filter(p => p.paymentMethod === 'Cash').reduce((s, p) => s + p.amount, 0), color: '#3b82f6' },
    { name: 'UPI', value: payments.filter(p => p.paymentMethod === 'UPI').reduce((s, p) => s + p.amount, 0), color: '#10b981' },
    { name: 'Bank Transfer', value: payments.filter(p => p.paymentMethod === 'Bank Transfer').reduce((s, p) => s + p.amount, 0), color: '#7c3aed' },
    { name: 'Other', value: payments.filter(p => p.paymentMethod === 'Other').reduce((s, p) => s + p.amount, 0), color: '#64748b' }
  ].filter(d => d.value > 0);

  return (
    <Navigation>
      <div className="space-y-6">
        <div className="flex justify-between items-center print:hidden">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-heading">Payments Registry</h1>
            <p className="text-zinc-500 text-sm">Record customer clearings, track cash flows, and manage transactions</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => window.print()} className="gap-2">
              <Printer className="h-4 w-4" /> Print Ledger
            </Button>
            <Button onClick={() => setShowAddModal(true)} className="gap-2">
              <PlusCircle className="h-4 w-4" /> Record Payment
            </Button>
          </div>
        </div>

        <PrintHeader />

        {/* Analytics charts (Hidden in print) */}
        {payments.length > 0 && paymentMethodsData.length > 0 && (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm print:hidden">
            <h3 className="text-xs font-bold text-zinc-550 dark:text-zinc-400 uppercase tracking-wider mb-4">Payment Methods Distribution</h3>
            <div className="h-[200px] w-full flex justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentMethodsData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {paymentMethodsData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => `₹${value.toLocaleString('en-IN')}`}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Payments Table */}
        <TableContainer>
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Payment ID</TableHeaderCell>
              <TableHeaderCell>Date</TableHeaderCell>
              <TableHeaderCell>Customer</TableHeaderCell>
              <TableHeaderCell>Method</TableHeaderCell>
              <TableHeaderCell>Transaction Ref</TableHeaderCell>
              <TableHeaderCell className="text-right">Amount (₹)</TableHeaderCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.map((p) => (
              <TableRow key={p._id}>
                <TableCell className="font-mono text-xs font-semibold">{p.paymentId}</TableCell>
                <TableCell>{new Date(p.date).toLocaleDateString()}</TableCell>
                <TableCell className="font-semibold text-zinc-900 dark:text-zinc-150">{p.customerId?.name || 'Deleted Customer'}</TableCell>
                <TableCell>
                  <Badge variant={
                    p.paymentMethod === 'UPI' ? 'success' :
                    p.paymentMethod === 'Bank Transfer' ? 'info' :
                    p.paymentMethod === 'Cash' ? 'neutral' : 'warning'
                  }>
                    {p.paymentMethod}
                  </Badge>
                </TableCell>
                <TableCell className="text-zinc-500 font-mono text-xs">{p.transactionRef || '-'}</TableCell>
                <TableCell className="text-right font-bold text-emerald-600 font-mono">
                  -₹{p.amount.toLocaleString('en-IN')}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </TableContainer>

        {/* Record Payment Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/60 backdrop-blur-sm p-4">
            <Card className="max-w-md w-full p-6 relative">
              <button onClick={() => setShowAddModal(false)} className="absolute top-4 right-4 p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400">
                <X className="h-5 w-5" />
              </button>
              <h2 className="text-lg font-bold font-heading mb-4">Record Customer Payment</h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-550 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Select Customer</label>
                  <select 
                    required 
                    value={formData.customerId}
                    onChange={(e) => setFormData({...formData, customerId: e.target.value})}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 p-2.5 text-sm bg-white dark:bg-zinc-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all outline-none text-zinc-900 dark:text-white"
                  >
                    <option value="">-- Choose Customer --</option>
                    {customers.map((c) => (
                      <option key={c._id} value={c._id}>{c.name} ({c.customerId})</option>
                    ))}
                  </select>
                </div>

                <Input 
                  label="Amount (₹)"
                  type="number"
                  required
                  placeholder="e.g. 5000"
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                />

                <div className="grid grid-cols-2 gap-3">
                  <Input 
                    label="Payment Date"
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                  />
                  <div>
                    <label className="block text-xs font-bold text-zinc-550 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Payment Method</label>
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
                  label="Transaction Reference (e.g. UPI Ref / Txn ID)"
                  type="text"
                  placeholder="e.g. TXN987654321"
                  value={formData.transactionRef}
                  onChange={(e) => setFormData({...formData, transactionRef: e.target.value})}
                />

                <div className="pt-2">
                  <Button type="submit" className="w-full py-2.5">
                    Confirm Payment Received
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
