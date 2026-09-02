'use client';
// cspell:ignore ANUPRIYA SABAR PANSHUAHAR Anurudh Khanjahanpur Manpur Anupriya

import React, { useState, useEffect } from 'react';
import { Navigation } from '../../components/Navigation';
import { getCustomers } from '../../services/customer.service';
import { createInvoice, getInvoices, getInvoiceById, deleteInvoice } from '../../services/invoice.service';
import { createPayment } from '../../services/payment.service';
import { PlusCircle, FileSpreadsheet, Printer, X, Eye, Trash2, Search, Calendar, DollarSign, MessageCircle } from 'lucide-react';
import { PrintHeader } from '../../components/PrintHeader';
import { Card, Button, Input, Badge, TableContainer, TableHeader, TableBody, TableRow, TableHeaderCell, TableCell } from '../../components/ui';

export default function InvoicesPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    customerId: '',
    billingPeriodStart: '',
    billingPeriodEnd: '',
    notes: ''
  });

  const [showPayModal, setShowPayModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [paymentReceiptData, setPaymentReceiptData] = useState<any>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [paymentRef, setPaymentRef] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [customersRes, invoicesRes] = await Promise.all([
        getCustomers({ limit: 1000 }),
        getInvoices()
      ]);
      setCustomers(customersRes?.data || []);
      setInvoices(invoicesRes?.data || []);
    } catch (err) {
      console.error('Error loading invoices data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const setDatePreset = (preset: 'today' | 'last15' | 'thisMonth' | 'lastMonth') => {
    const today = new Date();
    const formatDate = (d: Date) => d.toISOString().split('T')[0];

    if (preset === 'today') {
      const todayStr = formatDate(today);
      setFormData(prev => ({ ...prev, billingPeriodStart: todayStr, billingPeriodEnd: todayStr }));
    } else if (preset === 'last15') {
      const past15 = new Date();
      past15.setDate(today.getDate() - 15);
      setFormData(prev => ({ ...prev, billingPeriodStart: formatDate(past15), billingPeriodEnd: formatDate(today) }));
    } else if (preset === 'thisMonth') {
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
      setFormData(prev => ({ ...prev, billingPeriodStart: formatDate(firstDay), billingPeriodEnd: formatDate(today) }));
    } else if (preset === 'lastMonth') {
      const firstDayLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const lastDayLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      setFormData(prev => ({ ...prev, billingPeriodStart: formatDate(firstDayLastMonth), billingPeriodEnd: formatDate(lastDayLastMonth) }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createInvoice(formData);
      setShowAddModal(false);
      setFormData({
        customerId: '',
        billingPeriodStart: '',
        billingPeriodEnd: '',
        notes: ''
      });
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error generating invoice. Ensure the customer has milk entries in this date range.');
    }
  };

  const viewInvoiceDetail = async (id: string) => {
    try {
      const res = await getInvoiceById(id);
      setSelectedInvoice(res.data);
    } catch (err) {
      alert('Error fetching invoice details');
    }
  };

  const handleDeleteInvoice = async (id: string, invoiceNum: string) => {
    if (!window.confirm(`Are you sure you want to delete invoice ${invoiceNum}?`)) {
      return;
    }
    try {
      await deleteInvoice(id);
      if (selectedInvoice && selectedInvoice.invoice._id === id) {
        setSelectedInvoice(null);
      }
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error deleting invoice');
    }
  };

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    try {
      const custId = selectedInvoice.invoice.customerId?._id || selectedInvoice.invoice.customerId;
      const res = await createPayment({
        customerId: custId,
        amount: Number(paymentAmount),
        paymentMethod: paymentMethod,
        transactionRef: paymentRef,
        date: new Date().toISOString()
      });
      
      setPaymentReceiptData(res.data);
      setShowPayModal(false);
      setShowReceiptModal(true);
      
      setPaymentAmount('');
      setPaymentMethod('Cash');
      setPaymentRef('');
      
      viewInvoiceDetail(selectedInvoice.invoice._id);
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error recording payment');
    }
  };

  const handleReceiptWhatsAppShare = (paymentData: any) => {
    const phone = selectedInvoice.invoice.customerId?.mobile || '';
    const cleanPhone = phone.length === 10 ? `91${phone}` : phone;
    
    const customerName = selectedInvoice.invoice.customerId?.name || 'Customer';
    const amount = paymentData.amount;
    const method = paymentData.paymentMethod;
    const ref = paymentData.transactionRef || 'N/A';
    const payId = paymentData.paymentId;
    const date = new Date(paymentData.date).toLocaleDateString('en-GB');
    
    const text = `*ANUPRIYA SABAR DAIRY & PANSHUAHAR KENDRA*\nKhanjahanpur, Manpur, Gaya (Mob: 8651693758)\n\n*PAYMENT RECEIPT*\n------------------------------\nReceipt No: *${payId}*\nDate: *${date}*\nCustomer: *${customerName}*\nAmount Received: *₹${amount.toLocaleString('en-IN')}*\nPayment Method: *${method}*\nTxn/Ref ID: *${ref}*\n------------------------------\nThank you for your payment!\n_Anupriya Sabar Dairy_`;
    
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleReceiptSmsShare = (paymentData: any) => {
    const phone = selectedInvoice.invoice.customerId?.mobile || '';
    const customerName = selectedInvoice.invoice.customerId?.name || 'Customer';
    const amount = paymentData.amount;
    const payId = paymentData.paymentId;
    const date = new Date(paymentData.date).toLocaleDateString('en-GB');
    
    const text = `Hello ${customerName}, we received your payment of Rs ${amount} on ${date}. Receipt No: ${payId}. Thank you, Anupriya Sabar Dairy.`;
    
    const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const separator = isIos ? '&' : '?';
    window.open(`sms:${phone}${separator}body=${encodeURIComponent(text)}`, '_blank');
  };

  const handleWhatsAppShare = () => {
    if (!selectedInvoice) return;
    const phone = selectedInvoice.invoice.customerId?.mobile || '';
    const cleanPhone = phone.length === 10 ? `91${phone}` : phone;
    
    const invoiceNum = selectedInvoice.invoice.invoiceNumber;
    const customerName = selectedInvoice.invoice.customerId?.name || 'Customer';
    const amount = selectedInvoice.invoice.finalBalance;
    const start = new Date(selectedInvoice.invoice.billingPeriodStart).toLocaleDateString('en-GB');
    const end = new Date(selectedInvoice.invoice.billingPeriodEnd).toLocaleDateString('en-GB');
    
    const text = `*ANUPRIYA SABAR DAIRY & PANSHUAHAR KENDRA*\nKhanjahanpur, Manpur, Gaya (Mob: 8651693758)\n\n*BILLING STATEMENT / INVOICE*\n------------------------------\nInvoice No: *${invoiceNum}*\nPeriod: *${start} to ${end}*\nCustomer: *${customerName}*\n\n*Summary*:\n- Milk Total: ₹${selectedInvoice.invoice.totalAmount.toLocaleString('en-IN')}\n- Total Liters: ${selectedInvoice.invoice.totalQuantity} L\n- Previous Balance: ₹${selectedInvoice.invoice.previousOutstanding.toLocaleString('en-IN')}\n- *Current Net Balance: ₹${amount.toLocaleString('en-IN')}*\n------------------------------\nThank you for your business!\n_Anupriya Sabar Dairy_`;
    
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, '_blank');
  };

  // Filter invoices
  const filteredInvoices = invoices.filter((inv) => {
    const q = search.trim().toLowerCase();
    return !q ||
      inv.invoiceNumber?.toLowerCase().includes(q) ||
      inv.customerId?.name?.toLowerCase().includes(q) ||
      inv.customerId?.customerId?.toLowerCase().includes(q) ||
      inv.customerId?.mobile?.includes(q);
  });

  return (
    <Navigation>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-heading flex items-center gap-2">
              <FileSpreadsheet className="h-6 w-6 text-blue-600" /> Invoices & Billing Register
            </h1>
            <p className="text-zinc-500 text-sm">Generate period statements, audit customer milk bills, and print statements</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setShowAddModal(true)} className="gap-2">
              <PlusCircle className="h-4 w-4" /> Generate Invoice
            </Button>
          </div>
        </div>

        {!selectedInvoice && <PrintHeader />}

        {/* Search Bar */}
        <div className="bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-xs print:hidden flex flex-col sm:flex-row justify-between gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search invoice no, customer name, mobile..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <div className="text-xs text-zinc-500 self-center">
            Showing <strong className="text-zinc-900 dark:text-white">{filteredInvoices.length}</strong> invoices
          </div>
        </div>

        {/* Invoice List Table */}
        <div className="hidden md:block print:hidden">
          <TableContainer>
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Invoice No</TableHeaderCell>
                <TableHeaderCell>Customer</TableHeaderCell>
                <TableHeaderCell>Billing Period</TableHeaderCell>
                <TableHeaderCell className="text-right">Milk Quantity</TableHeaderCell>
                <TableHeaderCell className="text-right">Milk Total</TableHeaderCell>
                <TableHeaderCell className="text-right">Net Balance</TableHeaderCell>
                <TableHeaderCell className="text-right">Actions</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvoices.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-zinc-400">
                    No invoices generated yet. Click &quot;Generate Invoice&quot; to create a billing statement.
                  </TableCell>
                </TableRow>
              ) : (
                filteredInvoices.map((inv) => (
                  <TableRow key={inv._id}>
                    <TableCell className="font-mono text-xs font-bold text-blue-600">{inv.invoiceNumber}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-semibold text-zinc-900 dark:text-zinc-150">{inv.customerId?.name || 'Customer'}</p>
                        <p className="text-[11px] text-zinc-400 font-mono">{inv.customerId?.customerId} • {inv.customerId?.mobile}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-zinc-500 font-mono">
                      {new Date(inv.billingPeriodStart).toLocaleDateString('en-GB')} - {new Date(inv.billingPeriodEnd).toLocaleDateString('en-GB')}
                    </TableCell>
                    <TableCell className="text-right font-mono font-medium">{inv.totalQuantity} L</TableCell>
                    <TableCell className="text-right font-bold font-mono text-zinc-900 dark:text-white">
                      ₹{Math.floor(inv.totalAmount).toLocaleString('en-IN')}
                    </TableCell>
                    <TableCell className="text-right font-bold font-mono text-blue-600">
                      ₹{Math.floor(inv.finalBalance).toLocaleString('en-IN')}
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button variant="ghost" size="sm" onClick={() => viewInvoiceDetail(inv._id)} className="gap-1 text-xs">
                        <Eye className="h-3.5 w-3.5" /> View
                      </Button>
                      <button
                        onClick={() => handleDeleteInvoice(inv._id, inv.invoiceNumber)}
                        title="Delete Invoice"
                        className="p-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-500 rounded-lg transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </TableContainer>
        </div>

        {/* Mobile List Layout */}
        <div className="grid grid-cols-1 gap-3 md:hidden print:hidden">
          {filteredInvoices.map((inv) => (
            <Card key={inv._id} className="p-4 space-y-3 select-none">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-white leading-tight font-heading">
                    {inv.customerId?.name || 'Customer'}
                  </h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-zinc-400 font-mono">{inv.invoiceNumber}</span>
                  </div>
                </div>
                <span className="text-base font-bold text-zinc-900 dark:text-white font-mono">
                  ₹{Math.floor(inv.totalAmount).toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs py-2 border-t border-b border-zinc-100 dark:border-zinc-800/60 my-2">
                <span className="text-zinc-500 font-mono">
                  {new Date(inv.billingPeriodStart).toLocaleDateString('en-GB')} - {new Date(inv.billingPeriodEnd).toLocaleDateString('en-GB')}
                </span>
                <span className="font-semibold font-mono text-zinc-750 dark:text-zinc-250">
                  {inv.totalQuantity} L
                </span>
              </div>

              <div className="flex justify-between items-center pt-1">
                <button
                  onClick={() => handleDeleteInvoice(inv._id, inv.invoiceNumber)}
                  className="text-xs text-red-500 flex items-center gap-1 hover:underline"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
                <Button variant="ghost" size="sm" onClick={() => viewInvoiceDetail(inv._id)} className="gap-1 font-semibold text-xs py-2 px-3">
                  <Eye className="h-4 w-4" /> View Details
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {/* Generate Invoice Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/60 backdrop-blur-sm p-4">
            <Card className="max-w-lg w-full p-6 relative bg-white dark:bg-zinc-900">
              <button onClick={() => setShowAddModal(false)} className="absolute top-4 right-4 p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400">
                <X className="h-5 w-5" />
              </button>
              <h2 className="text-lg font-bold font-heading mb-1 text-zinc-900 dark:text-white">Generate Period Invoice</h2>
              <p className="text-xs text-zinc-500 mb-4">Calculate milk supply, rates, and past balances automatically.</p>

              {/* Quick Cycle Presets */}
              <div className="mb-4">
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">Quick Date Presets</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => setDatePreset('today')}
                    className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 hover:bg-zinc-100 text-zinc-700 dark:text-zinc-300 transition"
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    onClick={() => setDatePreset('last15')}
                    className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 hover:bg-zinc-100 text-zinc-700 dark:text-zinc-300 transition"
                  >
                    Last 15 Days
                  </button>
                  <button
                    type="button"
                    onClick={() => setDatePreset('thisMonth')}
                    className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 hover:bg-zinc-100 text-zinc-700 dark:text-zinc-300 transition"
                  >
                    This Month
                  </button>
                  <button
                    type="button"
                    onClick={() => setDatePreset('lastMonth')}
                    className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 hover:bg-zinc-100 text-zinc-700 dark:text-zinc-300 transition"
                  >
                    Last Month
                  </button>
                </div>
              </div>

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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input 
                    label="Period Start"
                    type="date" 
                    required 
                    value={formData.billingPeriodStart}
                    onChange={(e) => setFormData({...formData, billingPeriodStart: e.target.value})}
                  />
                  <Input 
                    label="Period End"
                    type="date" 
                    required 
                    value={formData.billingPeriodEnd}
                    onChange={(e) => setFormData({...formData, billingPeriodEnd: e.target.value})}
                  />
                </div>

                <Input 
                  label="Invoice Note (Optional)"
                  type="text" 
                  placeholder="e.g. Monthly milk settlement"
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                />

                <div className="pt-2">
                  <Button type="submit" className="w-full py-2.5">
                    Generate Cycle Invoice
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}

        {/* Invoice Detail Sheet Overlay */}
        {selectedInvoice && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/60 backdrop-blur-sm p-4 print:relative print:bg-transparent print:p-0">
            <Card className="max-w-2xl w-full p-6 relative max-h-[90vh] overflow-y-auto bg-white dark:bg-zinc-900 print:max-h-none print:overflow-visible print:border-none print:shadow-none print:p-0">
              <div className="flex justify-between items-center border-b border-zinc-150 dark:border-zinc-800 pb-4 mb-5 print:hidden">
                <h2 className="text-lg font-bold font-heading text-zinc-900 dark:text-white">Billing Statement</h2>
                <div className="flex gap-2">
                  {selectedInvoice.invoice.finalBalance > 0 && (
                    <Button 
                      variant="primary" 
                      onClick={() => {
                        setPaymentAmount(Math.floor(selectedInvoice.invoice.finalBalance).toString());
                        setShowPayModal(true);
                      }} 
                      className="gap-1.5 text-xs"
                    >
                      <DollarSign className="h-4 w-4" /> Pay Invoice
                    </Button>
                  )}
                  <Button variant="success" onClick={handleWhatsAppShare} className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs border-transparent">
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </Button>
                  <Button variant="secondary" onClick={() => window.print()} className="gap-1.5 text-xs">
                    <Printer className="h-4 w-4" /> Print PDF
                  </Button>
                  <button onClick={() => setSelectedInvoice(null)} className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-400">
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Printable Invoice Header */}
              <div className="text-center border-b-2 border-zinc-900 pb-4 mb-4">
                <h1 className="text-2xl font-black text-zinc-900 uppercase tracking-tight">ANUPRIYA SABAR DAIRY</h1>
                <h2 className="text-xs font-bold text-zinc-700 uppercase tracking-wider mt-0.5">& PANSHUAHAR KENDRA</h2>
                <p className="text-xs text-zinc-600 mt-1">Khanjahanpur, Near Petrol Tank, Manpur, Gaya – 823003, Bihar</p>
                <p className="text-xs text-zinc-600 font-semibold">Mob: 8651693758 • Owner: Anurudh Kumar</p>
                <div className="inline-block mt-2 px-3 py-0.5 bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-widest rounded-full">
                  Milk Billing Statement
                </div>
              </div>

              {/* Bill Details */}
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-3 text-xs border-b border-zinc-100 dark:border-zinc-800 pb-3">
                  <div>
                    <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold block">BILL TO:</span>
                    <p className="text-sm font-bold text-zinc-900 dark:text-white mt-0.5">{selectedInvoice.invoice.customerId?.name}</p>
                    <p className="text-zinc-500 font-mono">ID: {selectedInvoice.invoice.customerId?.customerId} • Mob: {selectedInvoice.invoice.customerId?.mobile}</p>
                    <p className="text-zinc-500">{selectedInvoice.invoice.customerId?.address}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold block">INVOICE NO:</span>
                    <h4 className="text-base font-extrabold text-blue-600 dark:text-blue-400 font-mono mt-0.5">{selectedInvoice.invoice.invoiceNumber}</h4>
                    <p className="text-zinc-500 font-mono">
                      {new Date(selectedInvoice.invoice.billingPeriodStart).toLocaleDateString('en-GB')} - {new Date(selectedInvoice.invoice.billingPeriodEnd).toLocaleDateString('en-GB')}
                    </p>
                  </div>
                </div>

                <div className="w-full">
                  <table className="min-w-full divide-y divide-zinc-200 text-left text-xs">
                    <thead>
                      <tr className="text-zinc-500 font-bold uppercase tracking-wider text-[10px]">
                        <th className="py-2">Date</th>
                        <th className="py-2">Shift / Type</th>
                        <th className="py-2 text-right">Qty</th>
                        <th className="py-2 text-right">Rate</th>
                        <th className="py-2 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 text-zinc-700 dark:text-zinc-300 font-mono">
                      {selectedInvoice.milkEntries?.map((entry: any) => (
                        <tr key={entry._id}>
                          <td className="py-1.5">{new Date(entry.date).toLocaleDateString('en-GB')}</td>
                          <td className="py-1.5 font-sans font-medium">{entry.shift || 'General'} • {entry.milkType}</td>
                          <td className="py-1.5 text-right">{entry.quantity} L</td>
                          <td className="py-1.5 text-right">₹{entry.rate}/L</td>
                          <td className="py-1.5 text-right font-bold">₹{Math.floor(entry.amount).toLocaleString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="border-t border-zinc-200 dark:border-zinc-800 pt-3 text-right space-y-1 text-xs">
                  <p className="text-zinc-500">Total Milk Quantity: <span className="font-bold text-zinc-900 dark:text-white font-mono">{selectedInvoice.invoice.totalQuantity} L</span></p>
                  <p className="text-zinc-500">Milk Value Subtotal: <span className="font-bold text-zinc-900 dark:text-white font-mono">₹{Math.floor(selectedInvoice.invoice.totalAmount).toLocaleString('en-IN')}</span></p>
                  <p className="text-zinc-500">Previous Balance: <span className="font-bold text-zinc-900 dark:text-white font-mono">₹{Math.floor(selectedInvoice.invoice.previousOutstanding).toLocaleString('en-IN')}</span></p>
                  <div className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-lg inline-block text-right my-2">
                    <p className="text-sm font-extrabold text-red-600">Net Due Balance: <span className="font-mono text-base ml-2">₹{Math.floor(selectedInvoice.invoice.finalBalance).toLocaleString('en-IN')}</span></p>
                  </div>
                </div>

                <div className="flex justify-between items-end pt-6 mt-4 border-t border-zinc-300 text-xs">
                  <div className="text-center">
                    <div className="w-32 border-b border-zinc-400 mb-1"></div>
                    <p className="text-[10px] font-semibold text-zinc-600">Customer Signature</p>
                  </div>
                  <div className="text-center">
                    <div className="w-32 border-b border-zinc-400 mb-1"></div>
                    <p className="text-[10px] font-bold text-zinc-900 dark:text-white">For Anupriya Dairy</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Record Invoice Payment Modal */}
        {showPayModal && selectedInvoice && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/60 backdrop-blur-sm p-4">
            <Card className="max-w-md w-full p-6 relative bg-white dark:bg-zinc-900">
              <button 
                onClick={() => setShowPayModal(false)} 
                className="absolute top-4 right-4 p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400"
              >
                <X className="h-5 w-5" />
              </button>
              <h2 className="text-lg font-bold font-heading mb-4 text-zinc-800 dark:text-white">Pay Invoice Statement</h2>
              
              <form onSubmit={handlePaySubmit} className="space-y-4">
                <div className="bg-zinc-50 dark:bg-zinc-800 p-3 rounded-lg border border-zinc-150 dark:border-zinc-800">
                  <p className="text-xs text-zinc-500">Customer: <span className="font-semibold text-zinc-800 dark:text-white">{selectedInvoice.invoice.customerId?.name}</span></p>
                  <p className="text-xs text-zinc-500 mt-1">Invoice: <span className="font-semibold text-zinc-800 dark:text-white font-mono">{selectedInvoice.invoice.invoiceNumber}</span></p>
                  <p className="text-xs text-zinc-500 mt-1">Outstanding: <span className="font-semibold text-zinc-800 dark:text-white font-mono">₹{Math.floor(selectedInvoice.invoice.finalBalance).toLocaleString('en-IN')}</span></p>
                </div>

                <Input 
                  label="Amount to Pay (₹)"
                  type="number"
                  required
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                />

                <div>
                  <label className="block text-xs font-bold text-zinc-550 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Payment Method</label>
                  <select 
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 p-2.5 text-sm bg-white dark:bg-zinc-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all outline-none text-zinc-900 dark:text-white"
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>

                <Input 
                  label="Transaction Reference (Optional)"
                  type="text"
                  placeholder="e.g. UPI ID or reference number"
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                />

                <div className="pt-2">
                  <Button type="submit" className="w-full py-2.5">
                    Submit Payment
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}

        {/* Payment Receipt Modal */}
        {showReceiptModal && paymentReceiptData && selectedInvoice && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/60 backdrop-blur-sm p-4">
            <Card className="max-w-md w-full p-6 relative text-center bg-white dark:bg-zinc-900">
              <button 
                onClick={() => setShowReceiptModal(false)} 
                className="absolute top-4 right-4 p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400"
              >
                <X className="h-5 w-5" />
              </button>
              
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-950/40 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-600 dark:text-emerald-400">
                <svg className="w-6 h-6 stroke-current" fill="none" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              </div>
              
              <h2 className="text-lg font-bold font-heading mb-1 text-zinc-800 dark:text-white">Payment Received!</h2>
              <p className="text-xs text-zinc-500 mb-6">Payment receipt has been generated successfully.</p>
              
              <div className="bg-zinc-50 dark:bg-zinc-800 p-4 rounded-lg border border-zinc-150 dark:border-zinc-800 text-left space-y-2 text-xs mb-6">
                <p className="text-zinc-500 flex justify-between">Receipt No: <span className="font-semibold text-zinc-800 dark:text-white font-mono">{paymentReceiptData.paymentId}</span></p>
                <p className="text-zinc-500 flex justify-between">Customer: <span className="font-semibold text-zinc-800 dark:text-white">{selectedInvoice.invoice.customerId?.name}</span></p>
                <p className="text-zinc-500 flex justify-between">Amount Received: <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">₹{Math.floor(paymentReceiptData.amount).toLocaleString('en-IN')}</span></p>
                <p className="text-zinc-500 flex justify-between">Payment Method: <span className="font-semibold text-zinc-800 dark:text-white">{paymentReceiptData.paymentMethod}</span></p>
                <p className="text-zinc-500 flex justify-between">Reference: <span className="font-semibold text-zinc-800 dark:text-white font-mono">{paymentReceiptData.transactionRef || '-'}</span></p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button 
                  variant="success" 
                  onClick={() => handleReceiptWhatsAppShare(paymentReceiptData)}
                  className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs border-transparent w-full"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp</span>
                </Button>
                <Button 
                  variant="secondary" 
                  onClick={() => handleReceiptSmsShare(paymentReceiptData)}
                  className="gap-1.5 w-full text-xs"
                >
                  Send Message
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </Navigation>
  );
}
