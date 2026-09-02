'use client';
// cspell:ignore Anurudh Khanjahanpur Manpur Anupriya

import React, { useState, useEffect } from 'react';
import { Navigation } from '../../components/Navigation';
import { getCustomers } from '../../services/customer.service';
import { createPayment, getPayments } from '../../services/payment.service';
import { PlusCircle, X, Printer, Search, CreditCard, MessageCircle, DollarSign, Calendar } from 'lucide-react';
import { PrintHeader } from '../../components/PrintHeader';
import { Card, Button, Input, Badge, TableContainer, TableHeader, TableBody, TableRow, TableHeaderCell, TableCell } from '../../components/ui';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function PaymentsPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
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
    
    const text = `*ANUPRIYA SABAR DAIRY & PANSHUAHAR KENDRA*\nKhanjahanpur, Manpur, Gaya (Mob: 8651693758)\n\n*PAYMENT RECEIPT*\n------------------------------\nReceipt No: *${payId}*\nDate: *${date}*\nCustomer: *${customerName}*\nAmount Received: *₹${amount.toLocaleString('en-IN')}*\nPayment Method: *${method}*\nTxn/Ref ID: *${ref}*\n------------------------------\nThank you for your payment!\n_Anupriya Sabar Dairy_`;
    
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
    
    const text = `Hello ${customerName}, we received your payment of Rs ${amount} on ${date}. Receipt No: ${payId}. Thank you, Anupriya Sabar Dairy.`;
    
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

  // Filter payments
  const filteredPayments = payments.filter((p) => {
    const q = search.trim().toLowerCase();
    const matchesSearch = !q ||
      p.paymentId?.toLowerCase().includes(q) ||
      p.customerId?.name?.toLowerCase().includes(q) ||
      p.customerId?.customerId?.toLowerCase().includes(q) ||
      p.customerId?.mobile?.includes(q) ||
      p.transactionRef?.toLowerCase().includes(q);

    const matchesMethod = methodFilter === 'ALL' || p.paymentMethod === methodFilter;

    let matchesDate = true;
    if (startDate) {
      matchesDate = matchesDate && new Date(p.date) >= new Date(startDate);
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      matchesDate = matchesDate && new Date(p.date) <= end;
    }

    return matchesSearch && matchesMethod && matchesDate;
  });

  const totalFilteredSum = filteredPayments.reduce((s, p) => s + (p.amount || 0), 0);
  const totalCashSum = filteredPayments.filter(p => p.paymentMethod === 'Cash').reduce((s, p) => s + p.amount, 0);
  const totalOnlineSum = filteredPayments.filter(p => p.paymentMethod === 'UPI' || p.paymentMethod === 'Bank Transfer').reduce((s, p) => s + p.amount, 0);

  const paymentMethodsData = [
    { name: 'Cash', value: payments.filter(p => p.paymentMethod === 'Cash').reduce((s, p) => s + p.amount, 0), color: '#3b82f6' },
    { name: 'UPI', value: payments.filter(p => p.paymentMethod === 'UPI').reduce((s, p) => s + p.amount, 0), color: '#10b981' },
    { name: 'Bank Transfer', value: payments.filter(p => p.paymentMethod === 'Bank Transfer').reduce((s, p) => s + p.amount, 0), color: '#7c3aed' },
    { name: 'Other', value: payments.filter(p => p.paymentMethod === 'Other').reduce((s, p) => s + p.amount, 0), color: '#64748b' }
  ].filter(d => d.value > 0);

  return (
    <Navigation>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-heading flex items-center gap-2">
              <CreditCard className="h-6 w-6 text-blue-600" /> Payments & Receipts Ledger
            </h1>
            <p className="text-zinc-500 text-sm">Record customer clearings, audit receipts, and print payment ledger reports</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => window.print()} className="gap-2 text-xs sm:text-sm">
              <Printer className="h-4 w-4" /> Print Ledger Report
            </Button>
            <Button onClick={() => setShowAddModal(true)} className="gap-2 text-xs sm:text-sm">
              <PlusCircle className="h-4 w-4" /> Record Payment
            </Button>
          </div>
        </div>

        {/* Printable Header */}
        <div className="hidden print:block">
          <div className="text-center border-b-2 border-zinc-900 pb-4 mb-4">
            <h1 className="text-2xl font-black text-zinc-900 uppercase tracking-tight">ANUPRIYA SABAR DAIRY</h1>
            <h2 className="text-xs font-bold text-zinc-700 uppercase tracking-wider mt-0.5">& PANSHUAHAR KENDRA</h2>
            <p className="text-xs text-zinc-600 mt-1">Khanjahanpur, Near Petrol Tank, Manpur, Gaya – 823003, Bihar</p>
            <p className="text-xs text-zinc-600 font-semibold">Mob: 8651693758 • Owner: Anurudh Kumar</p>
            <div className="inline-block mt-2 px-3 py-0.5 bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-widest rounded-full">
              Customer Payments & Collections Ledger
            </div>
            <p className="text-xs text-zinc-500 mt-2 font-mono">
              Printed on: {new Date().toLocaleDateString('en-GB')} {new Date().toLocaleTimeString()}
            </p>
          </div>

          {/* Printable Summary KPI */}
          <div className="grid grid-cols-3 gap-3 border border-zinc-300 p-3 rounded-lg mb-4 text-center">
            <div>
              <p className="text-[10px] font-bold uppercase text-zinc-500">Total Entries</p>
              <p className="text-lg font-bold text-zinc-900 font-mono">{filteredPayments.length}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase text-zinc-500">Cash Received</p>
              <p className="text-lg font-bold text-zinc-900 font-mono">₹{totalCashSum.toLocaleString('en-IN')}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase text-zinc-500">Total Payments Sum</p>
              <p className="text-lg font-black text-zinc-900 font-mono">₹{totalFilteredSum.toLocaleString('en-IN')}</p>
            </div>
          </div>
        </div>

        {/* Search & Filter Toolbar (Hidden in print) */}
        <div className="bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 shadow-xs print:hidden">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search payment ID, customer, mobile, ref..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="w-full py-2 px-3 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white outline-none focus:border-blue-500"
            >
              <option value="ALL">All Payment Methods</option>
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>

          <div>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full py-2 px-3 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white outline-none focus:border-blue-500"
              title="From Date"
            />
          </div>

          <div>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full py-2 px-3 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white outline-none focus:border-blue-500"
              title="To Date"
            />
          </div>
        </div>

        {/* Analytics charts (Hidden in print) */}
        {payments.length > 0 && paymentMethodsData.length > 0 && (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm print:hidden">
            <h3 className="text-xs font-bold text-zinc-550 dark:text-zinc-400 uppercase tracking-wider mb-4">Payment Methods Distribution</h3>
            <div className="h-[180px] w-full flex justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentMethodsData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={65}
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

        {/* Payments Table — Visible on desktop AND in print output */}
        <div className="hidden md:block print:block">
          <TableContainer className="print:border-zinc-300 print:shadow-none">
            <TableHeader className="print:bg-zinc-100">
              <TableRow className="print:border-b-2 print:border-zinc-900">
                <TableHeaderCell className="print:text-black print:font-bold">Payment ID</TableHeaderCell>
                <TableHeaderCell className="print:text-black print:font-bold">Date</TableHeaderCell>
                <TableHeaderCell className="print:text-black print:font-bold">Customer</TableHeaderCell>
                <TableHeaderCell className="print:text-black print:font-bold">Method</TableHeaderCell>
                <TableHeaderCell className="print:text-black print:font-bold">Transaction Ref</TableHeaderCell>
                <TableHeaderCell className="text-right print:text-black print:font-bold">Amount Received</TableHeaderCell>
                <TableHeaderCell className="text-center print:hidden">Actions</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPayments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-zinc-400 print:text-black">
                    No payment records found matching the filters.
                  </TableCell>
                </TableRow>
              ) : (
                filteredPayments.map((p) => (
                  <TableRow key={p._id} className="print:border-b print:border-zinc-200">
                    <TableCell className="font-mono text-xs font-semibold print:text-black">{p.paymentId}</TableCell>
                    <TableCell className="print:text-black">{new Date(p.date).toLocaleDateString('en-GB')}</TableCell>
                    <TableCell className="font-semibold text-zinc-900 dark:text-zinc-150 print:text-black">
                      <div>
                        <p>{p.customerId?.name || 'Customer'}</p>
                        <p className="text-[10px] text-zinc-400 print:text-zinc-600 font-mono">{p.customerId?.customerId} {p.customerId?.mobile ? `• ${p.customerId?.mobile}` : ''}</p>
                      </div>
                    </TableCell>
                    <TableCell className="print:text-black">
                      <span className="print:hidden">
                        <Badge variant={
                          p.paymentMethod === 'UPI' ? 'success' :
                          p.paymentMethod === 'Bank Transfer' ? 'info' :
                          p.paymentMethod === 'Cash' ? 'neutral' : 'warning'
                        }>
                          {p.paymentMethod}
                        </Badge>
                      </span>
                      <span className="hidden print:inline font-semibold">{p.paymentMethod}</span>
                    </TableCell>
                    <TableCell className="text-zinc-500 font-mono text-xs print:text-black">{p.transactionRef || '-'}</TableCell>
                    <TableCell className="text-right font-bold text-emerald-600 font-mono print:text-black">
                      ₹{Math.floor(p.amount).toLocaleString('en-IN')}
                    </TableCell>
                    <TableCell className="text-center print:hidden">
                      <div className="flex justify-center gap-1.5">
                        <button
                          onClick={() => handleWhatsAppShare(p)}
                          title="Share WhatsApp"
                          className="p-1.5 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 text-emerald-600 rounded-lg transition-all"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleSmsShare(p)}
                          title="Send Message"
                          className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 rounded-lg transition-all"
                        >
                          <svg className="w-4 h-4 fill-none stroke-current" strokeWidth="2.5" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 9.75a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                          </svg>
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}

              {/* Table Footer Summary Row */}
              {filteredPayments.length > 0 && (
                <TableRow className="bg-zinc-100 dark:bg-zinc-800/80 font-bold print:bg-zinc-100 print:border-t-2 print:border-zinc-900">
                  <TableCell colSpan={5} className="text-xs uppercase tracking-wider font-bold text-zinc-900 dark:text-white print:text-black">
                    Total Received ({filteredPayments.length} records)
                  </TableCell>
                  <TableCell className="text-right font-mono font-black text-emerald-600 print:text-black text-sm">
                    ₹{totalFilteredSum.toLocaleString('en-IN')}
                  </TableCell>
                  <TableCell className="print:hidden"></TableCell>
                </TableRow>
              )}
            </TableBody>
          </TableContainer>
        </div>

        {/* Printable Footer Signatures */}
        <div className="hidden print:flex justify-between items-end pt-12 mt-8 border-t border-zinc-300 text-xs">
          <div className="text-center">
            <div className="w-36 border-b border-zinc-400 mb-1"></div>
            <p className="text-[10px] font-semibold text-zinc-600">Accountant / Cashier</p>
          </div>
          <div className="text-center">
            <div className="w-36 border-b border-zinc-400 mb-1"></div>
            <p className="text-[10px] font-bold text-zinc-900">Authorized Signatory (Anupriya Dairy)</p>
          </div>
        </div>

        {/* Mobile List Layout (Hidden in Print) */}
        <div className="grid grid-cols-1 gap-3 md:hidden print:hidden">
          {filteredPayments.map((p) => (
            <Card key={p._id} className="p-4 space-y-3.5 select-none hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-white leading-tight font-heading">
                    {p.customerId?.name || 'Customer'}
                  </h4>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-[10px] text-zinc-400 font-mono">{p.paymentId}</span>
                    <span className="text-[10px] text-zinc-400">{new Date(p.date).toLocaleDateString('en-GB')}</span>
                  </div>
                </div>
                <span className="text-base font-bold text-emerald-600 font-mono">
                  ₹{Math.floor(p.amount).toLocaleString('en-IN')}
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
                  <MessageCircle className="w-3.5 h-3.5" />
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
            <Card className="max-w-md w-full p-6 relative bg-white dark:bg-zinc-900">
              <button onClick={() => setShowAddModal(false)} className="absolute top-4 right-4 p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400">
                <X className="h-5 w-5" />
              </button>
              <h2 className="text-lg font-bold font-heading mb-4 text-zinc-900 dark:text-white">Record Customer Payment</h2>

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
