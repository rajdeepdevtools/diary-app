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
      const customersRes = await getCustomers({ limit: 1000 });
      if (customersRes && customersRes.data) {
        setCustomers(customersRes.data);
      }
    } catch (err) {
      console.error('Error fetching customers:', err);
    }

    try {
      const paymentsRes = await getPayments();
      if (paymentsRes && paymentsRes.data) {
        setPayments(paymentsRes.data);
      }
    } catch (err) {
      console.error('Error fetching payments:', err);
    }
  };

  const handleWhatsAppShare = (p: any) => {
    const phone = p.customerId?.mobile || '';
    const cleanPhone = phone.length === 10 ? `91${phone}` : phone;
    
    const customerName = p.customerId?.name || 'Customer';
    const amount = p.amount;
    const method = p.paymentMethod;
    const ref = p.transactionRef || 'N/A';
    const payId = p.paymentId;
    const date = new Date(p.date).toLocaleDateString('en-GB');
    
    const text = `Hello *${customerName}*,\n\nWe have received your payment of *₹${amount.toLocaleString('en-IN')}* on *${date}*.\n\n*Receipt Details*:\n- Receipt No: ${payId}\n- Payment Method: ${method}\n- Ref/Txn ID: ${ref}\n\nThank you for your payment.\n_Anupriya Sabar Dairy_`;
    
    const encodedText = encodeURIComponent(text);
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodedText}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleSmsShare = (p: any) => {
    const phone = p.customerId?.mobile || '';
    const customerName = p.customerId?.name || 'Customer';
    const amount = p.amount;
    const payId = p.paymentId;
    const date = new Date(p.date).toLocaleDateString('en-GB');
    
    const text = `Hello ${customerName}, we received your payment of ₹${amount} on ${date}. Receipt No: ${payId}. Thank you, Anupriya Sabar Dairy.`;
    
    const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const separator = isIos ? '&' : '?';
    const smsUrl = `sms:${phone}${separator}body=${encodeURIComponent(text)}`;
    window.open(smsUrl, '_blank');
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-heading">Payments Registry</h1>
            <p className="text-zinc-500 text-sm">Record customer clearings, track cash flows, and manage transactions</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => window.print()} className="gap-2 text-xs sm:text-sm">
              <Printer className="h-4 w-4" /> Print Ledger
            </Button>
            <Button onClick={() => setShowAddModal(true)} className="gap-2 text-xs sm:text-sm">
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
        <div className="hidden md:block">
          <TableContainer>
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Payment ID</TableHeaderCell>
                <TableHeaderCell>Date</TableHeaderCell>
                <TableHeaderCell>Customer</TableHeaderCell>
                <TableHeaderCell>Method</TableHeaderCell>
                <TableHeaderCell>Transaction Ref</TableHeaderCell>
                <TableHeaderCell className="text-right">Amount (₹)</TableHeaderCell>
                <TableHeaderCell className="text-center print:hidden">Actions</TableHeaderCell>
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
                  <TableCell className="text-center print:hidden">
                    <div className="flex justify-center gap-1.5">
                      <button
                        onClick={() => handleWhatsAppShare(p)}
                        title="Share WhatsApp"
                        className="p-1 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-emerald-600 rounded transition-all"
                      >
                        <svg className="w-4.5 h-4.5 fill-current" viewBox="0 0 24 24">
                          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.42 9.864-9.858.002-2.635-1.022-5.11-2.884-6.974C16.592 1.909 14.119.884 11.487.884 6.05 1.884 1.625 6.305 1.62 11.742c-.001 1.754.463 3.467 1.341 4.966L1.875 21.8l5.244-1.378-.472-.268z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleSmsShare(p)}
                        title="Send Message"
                        className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 rounded transition-all"
                      >
                        <svg className="w-4.5 h-4.5 fill-none stroke-current" strokeWidth="2.5" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 9.75a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                        </svg>
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </TableContainer>
        </div>

        {/* Mobile List Layout */}
        <div className="grid grid-cols-1 gap-3 md:hidden print:hidden">
          {payments.map((p) => (
            <Card key={p._id} className="p-4 space-y-3.5 select-none hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-white leading-tight font-heading">
                    {p.customerId?.name || 'Deleted Customer'}
                  </h4>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-[10px] text-zinc-400 font-mono">{p.paymentId}</span>
                    <span className="text-[10px] text-zinc-400">{new Date(p.date).toLocaleDateString()}</span>
                  </div>
                </div>
                <span className="text-base font-bold text-emerald-600 font-mono">
                  -₹{p.amount.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs pt-2.5 border-t border-zinc-100 dark:border-zinc-800/60">
                <div className="flex gap-2 items-center">
                  <span className="text-zinc-450 dark:text-zinc-550">Method:</span>
                  <Badge variant={
                    p.paymentMethod === 'UPI' ? 'success' :
                    p.paymentMethod === 'Bank Transfer' ? 'info' :
                    p.paymentMethod === 'Cash' ? 'neutral' : 'warning'
                  }>
                    {p.paymentMethod}
                  </Badge>
                </div>
                {p.transactionRef && (
                  <span className="font-mono text-[10px] text-zinc-450 truncate max-w-[120px]">
                    Ref: {p.transactionRef}
                  </span>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2.5 border-t border-zinc-100 dark:border-zinc-800/60">
                <button
                  onClick={() => handleWhatsAppShare(p)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500/10 dark:bg-green-500/20 hover:bg-green-500/20 text-green-600 dark:text-green-400 text-xs font-semibold rounded-lg transition-all"
                >
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.42 9.864-9.858.002-2.635-1.022-5.11-2.884-6.974C16.592 1.909 14.119.884 11.487.884 6.05 1.884 1.625 6.305 1.62 11.742c-.001 1.754.463 3.467 1.341 4.966L1.875 21.8l5.244-1.378-.472-.268z" />
                  </svg>
                  <span>WhatsApp</span>
                </button>
                <button
                  onClick={() => handleSmsShare(p)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-650 dark:text-zinc-350 text-xs font-semibold rounded-lg transition-all"
                >
                  <svg className="w-3.5 h-3.5 fill-none stroke-current" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 9.75a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                  </svg>
                  <span>SMS</span>
                </button>
              </div>
            </Card>
          ))}
        </div>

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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
