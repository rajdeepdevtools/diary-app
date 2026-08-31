'use client';
// cspell:ignore ANUPRIYA SABAR PANSHUAHAR Anurudh Khanjahanpur Manpur Anupriya

import React, { useState, useEffect } from 'react';
import { Navigation } from '../../components/Navigation';
import { getCustomers } from '../../services/customer.service';
import { createInvoice, getInvoices, getInvoiceById } from '../../services/invoice.service';
import { createPayment } from '../../services/payment.service';
import { PlusCircle, FileText, Printer, X, Eye, Calendar, DollarSign } from 'lucide-react';
import { PrintHeader } from '../../components/PrintHeader';
import { Card, Button, Input, Badge, TableContainer, TableHeader, TableBody, TableRow, TableHeaderCell, TableCell } from '../../components/ui';

export default function InvoicesPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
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
    try {
      const customersRes = await getCustomers();
      const invoicesRes = await getInvoices();
      setCustomers(customersRes.data);
      setInvoices(invoicesRes.data);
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
      alert(err.response?.data?.message || 'Error generating invoice');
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

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    try {
      const res = await createPayment({
        customerId: selectedInvoice.invoice.customerId?._id,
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
    
    const customerName = selectedInvoice.invoice.customerId?.name;
    const amount = paymentData.amount;
    const method = paymentData.paymentMethod;
    const ref = paymentData.transactionRef || 'N/A';
    const payId = paymentData.paymentId;
    const date = new Date(paymentData.date).toLocaleDateString('en-GB');
    
    const text = `Hello *${customerName}*,\n\nWe have received your payment of *₹${amount.toLocaleString('en-IN')}* on *${date}*.\n\n*Receipt Details*:\n- Receipt No: ${payId}\n- Payment Method: ${method}\n- Ref/Txn ID: ${ref}\n\nThank you for your payment.\n_Anupriya Sabar Dairy_`;
    
    const encodedText = encodeURIComponent(text);
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodedText}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleReceiptSmsShare = (paymentData: any) => {
    const phone = selectedInvoice.invoice.customerId?.mobile || '';
    const customerName = selectedInvoice.invoice.customerId?.name;
    const amount = paymentData.amount;
    const payId = paymentData.paymentId;
    const date = new Date(paymentData.date).toLocaleDateString('en-GB');
    
    const text = `Hello ${customerName}, we received your payment of ₹${amount} on ${date}. Receipt No: ${payId}. Thank you, Anupriya Sabar Dairy.`;
    
    const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const separator = isIos ? '&' : '?';
    const smsUrl = `sms:${phone}${separator}body=${encodeURIComponent(text)}`;
    window.open(smsUrl, '_blank');
  };

  const handleWhatsAppShare = () => {
    if (!selectedInvoice) return;
    const phone = selectedInvoice.invoice.customerId?.mobile || '';
    const cleanPhone = phone.length === 10 ? `91${phone}` : phone;
    
    const invoiceNum = selectedInvoice.invoice.invoiceNumber;
    const customerName = selectedInvoice.invoice.customerId?.name;
    const amount = selectedInvoice.invoice.finalBalance;
    const start = new Date(selectedInvoice.invoice.billingPeriodStart).toLocaleDateString('en-GB');
    const end = new Date(selectedInvoice.invoice.billingPeriodEnd).toLocaleDateString('en-GB');
    
    const text = `Hello *${customerName}*,\n\nYour billing statement *${invoiceNum}* for the period *${start} - ${end}* has been generated.\n\n*Statement Summary*:\n- Milk Value: ₹${selectedInvoice.invoice.totalAmount.toLocaleString('en-IN')}\n- Previous Outstanding: ₹${selectedInvoice.invoice.previousOutstanding.toLocaleString('en-IN')}\n- *Total Final Balance: ₹${amount.toLocaleString('en-IN')}*\n\nThank you for your business.\n_Anupriya Sabar Dairy_`;
    
    const encodedText = encodeURIComponent(text);
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodedText}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <Navigation>
      <div className="space-y-6">
        <div className="flex justify-between items-center print:hidden">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-heading">Invoices Register</h1>
            <p className="text-zinc-500 text-sm">Manage client billing terms, auto-generate cycles, and view statements</p>
          </div>
          <Button onClick={() => setShowAddModal(true)} className="gap-2">
            <PlusCircle className="h-4 w-4" /> Generate Invoice
          </Button>
        </div>

        {!selectedInvoice && <PrintHeader />}

        {/* Invoice List Table */}
        <div className="hidden md:block print:hidden">
          <TableContainer>
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Invoice No</TableHeaderCell>
                <TableHeaderCell>Customer</TableHeaderCell>
                <TableHeaderCell>Billing Period</TableHeaderCell>
                <TableHeaderCell className="text-right">Milk Quantity</TableHeaderCell>
                <TableHeaderCell className="text-right">Billing Total</TableHeaderCell>
                <TableHeaderCell className="text-right">Actions</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((inv) => (
                <TableRow key={inv._id}>
                  <TableCell className="font-mono text-xs font-semibold">{inv.invoiceNumber}</TableCell>
                  <TableCell className="font-semibold text-zinc-900 dark:text-zinc-150">{inv.customerId?.name || 'N/A'}</TableCell>
                  <TableCell className="text-xs text-zinc-500 font-mono">
                    {new Date(inv.billingPeriodStart).toLocaleDateString()} - {new Date(inv.billingPeriodEnd).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right font-mono font-medium">{inv.totalQuantity} L</TableCell>
                  <TableCell className="text-right font-bold font-mono">₹{inv.totalAmount.toLocaleString('en-IN')}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => viewInvoiceDetail(inv._id)} className="gap-1">
                      <Eye className="h-4 w-4" /> View Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </TableContainer>
        </div>

        {/* Mobile List Layout */}
        <div className="grid grid-cols-1 gap-3 md:hidden print:hidden">
          {invoices.map((inv) => (
            <Card key={inv._id} className="p-4 space-y-3.5 select-none hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-white leading-tight font-heading">
                    {inv.customerId?.name || 'N/A'}
                  </h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-zinc-400 font-mono">{inv.invoiceNumber}</span>
                  </div>
                </div>
                <span className="text-base font-bold text-zinc-900 dark:text-white font-mono">
                  ₹{inv.totalAmount.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="flex justify-between items-center text-xs py-2 border-t border-b border-zinc-100 dark:border-zinc-800/60 my-2">
                <span className="text-zinc-500 font-mono">
                  {new Date(inv.billingPeriodStart).toLocaleDateString()} - {new Date(inv.billingPeriodEnd).toLocaleDateString()}
                </span>
                <span className="font-semibold font-mono text-zinc-750 dark:text-zinc-250">
                  {inv.totalQuantity} L
                </span>
              </div>

              <div className="flex justify-end pt-1">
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
            <Card className="max-w-md w-full p-6 relative">
              <button onClick={() => setShowAddModal(false)} className="absolute top-4 right-4 p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400">
                <X className="h-5 w-5" />
              </button>
              <h2 className="text-lg font-bold font-heading mb-4">Generate Billing Invoice</h2>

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
                  placeholder="e.g. August mid-term bill"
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
            <Card className="max-w-2xl w-full p-6 relative max-h-[90vh] overflow-y-auto print:max-h-none print:overflow-visible print:border-none print:shadow-none print:p-0">
              <div className="flex justify-between items-center border-b border-zinc-150 dark:border-zinc-850 pb-4 mb-5 print:hidden">
                <h2 className="text-lg font-bold font-heading">Billing Statement Summary</h2>
                <div className="flex gap-2">
                  {selectedInvoice.invoice.finalBalance > 0 && (
                    <Button 
                      variant="primary" 
                      onClick={() => {
                        setPaymentAmount(selectedInvoice.invoice.finalBalance.toString());
                        setShowPayModal(true);
                      }} 
                      className="gap-1.5"
                    >
                      <DollarSign className="h-4 w-4" /> Pay Invoice
                    </Button>
                  )}
                  <Button variant="success" onClick={handleWhatsAppShare} className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs border-transparent">
                    <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.42 9.864-9.858.002-2.635-1.022-5.11-2.884-6.974C16.592 1.909 14.119.884 11.487.884 6.05 1.884 1.625 6.305 1.62 11.742c-.001 1.754.463 3.467 1.341 4.966L1.875 21.8l5.244-1.378-.472-.268z" />
                    </svg>
                    <span>Share WhatsApp</span>
                  </Button>
                  <Button 
                    variant="secondary" 
                    onClick={() => {
                      const phone = selectedInvoice.invoice.customerId?.mobile || '';
                      const customerName = selectedInvoice.invoice.customerId?.name || '';
                      const amount = selectedInvoice.invoice.finalBalance;
                      const invoiceNum = selectedInvoice.invoice.invoiceNumber;
                      const text = `Hello ${customerName}, your billing statement ${invoiceNum} has been generated. Total outstanding balance is Rs ${amount}. Please pay. Thank you, Anupriya Sabar Dairy.`;
                      const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent);
                      const separator = isIos ? '&' : '?';
                      window.open(`sms:${phone}${separator}body=${encodeURIComponent(text)}`, '_blank');
                    }} 
                    className="gap-1.5"
                  >
                    Send Message
                  </Button>
                  <Button variant="secondary" onClick={() => window.print()} className="gap-1.5">
                    <Printer className="h-4 w-4" /> Print PDF
                  </Button>
                  <button onClick={() => setSelectedInvoice(null)} className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-850 rounded-lg text-zinc-400">
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Printable Invoice Header */}
              <div className="hidden print:flex justify-between items-center border-b-2 border-zinc-900 pb-6 mb-6">
                <div className="flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/logo.jpg" alt="Logo" className="w-20 h-20 object-contain rounded-full" />
                  <div>
                    <h1 className="text-3xl font-black text-zinc-900 tracking-tight m-0 leading-none">ANUPRIYA SABAR DAIRY</h1>
                    <h2 className="text-lg font-bold text-zinc-650 tracking-wide mt-1">& PANSHUAHAR KENDRA</h2>
                    <p className="text-sm text-zinc-550 mt-2 font-semibold">Owner: Anurudh Kumar (Mob: 8651693758)</p>
                  </div>
                </div>
                <div className="text-right text-sm text-zinc-700 space-y-1">
                  <p className="font-semibold">Khanjahanpur, Near Petrol Tank</p>
                  <p>Manpur, Gaya – 823003, Bihar</p>
                  <p className="text-xs text-zinc-500 font-mono">Invoice Date: {new Date(selectedInvoice.invoice.createdAt).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Bill Details */}
              <div className="space-y-6">
                <div className="flex justify-between items-start border-b border-zinc-100 dark:border-zinc-800 pb-4">
                  <div>
                    <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold">BILL TO:</p>
                    <p className="text-base font-bold mt-1 text-zinc-900 dark:text-white">{selectedInvoice.invoice.customerId?.name}</p>
                    <p className="text-xs text-zinc-500 mt-1">Mobile: {selectedInvoice.invoice.customerId?.mobile}</p>
                    <p className="text-xs text-zinc-500">Address: {selectedInvoice.invoice.customerId?.address}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold">INVOICE NO:</p>
                    <h4 className="text-lg font-extrabold text-blue-600 dark:text-blue-400 font-mono mt-1">{selectedInvoice.invoice.invoiceNumber}</h4>
                    <p className="text-xs text-zinc-550 mt-1 font-mono">
                      Period: {new Date(selectedInvoice.invoice.billingPeriodStart).toLocaleDateString()} - {new Date(selectedInvoice.invoice.billingPeriodEnd).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="w-full">
                  <table className="min-w-full divide-y divide-zinc-200 text-left text-xs">
                    <thead>
                      <tr className="text-zinc-400 font-bold uppercase tracking-wider">
                        <th className="py-2.5">Date</th>
                        <th className="py-2.5">Type</th>
                        <th className="py-2.5 text-right">Quantity</th>
                        <th className="py-2.5 text-right">Rate</th>
                        <th className="py-2.5 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 text-zinc-700 dark:text-zinc-300 font-mono">
                      {selectedInvoice.milkEntries.map((entry: any) => (
                        <tr key={entry._id}>
                          <td className="py-2">{new Date(entry.date).toLocaleDateString()}</td>
                          <td className="py-2 font-sans font-medium">{entry.milkType}</td>
                          <td className="py-2 text-right">{entry.quantity} L</td>
                          <td className="py-2 text-right">₹{entry.rate}/L</td>
                          <td className="py-2 text-right font-bold">₹{entry.amount.toLocaleString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4 text-right space-y-1.5 text-xs">
                  <p className="text-zinc-500">Milk Value (Subtotal): <span className="font-bold text-zinc-900 dark:text-white font-mono">₹{selectedInvoice.invoice.totalAmount.toLocaleString('en-IN')}</span></p>
                  <p className="text-zinc-500">Previous Outstanding: <span className="font-bold text-zinc-900 dark:text-white font-mono">₹{selectedInvoice.invoice.previousOutstanding.toLocaleString('en-IN')}</span></p>
                  <p className="text-sm font-extrabold text-red-600">Final Balance: <span className="font-mono text-base">₹{selectedInvoice.invoice.finalBalance.toLocaleString('en-IN')}</span></p>
                </div>

                <div className="border-t border-zinc-100 dark:border-zinc-850 pt-4 text-center text-xs text-zinc-400 italic">
                  Thank you for your business. Generated via Anupriya Dairy Control Room.
                </div>
              </div>
            </Card>
          </div>
        )}
        {/* Record Invoice Payment Modal */}
        {showPayModal && selectedInvoice && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/60 backdrop-blur-sm p-4">
            <Card className="max-w-md w-full p-6 relative">
              <button 
                onClick={() => setShowPayModal(false)} 
                className="absolute top-4 right-4 p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-850 text-zinc-400"
              >
                <X className="h-5 w-5" />
              </button>
              <h2 className="text-lg font-bold font-heading mb-4 text-zinc-800 dark:text-white">Pay Invoice Statement</h2>
              
              <form onSubmit={handlePaySubmit} className="space-y-4">
                <div className="bg-zinc-50 dark:bg-zinc-800 p-3 rounded-lg border border-zinc-150 dark:border-zinc-805">
                  <p className="text-xs text-zinc-500">Customer: <span className="font-semibold text-zinc-800 dark:text-white">{selectedInvoice.invoice.customerId?.name}</span></p>
                  <p className="text-xs text-zinc-500 mt-1">Invoice: <span className="font-semibold text-zinc-800 dark:text-white font-mono">{selectedInvoice.invoice.invoiceNumber}</span></p>
                  <p className="text-xs text-zinc-500 mt-1">Outstanding: <span className="font-semibold text-zinc-800 dark:text-white font-mono">₹{selectedInvoice.invoice.finalBalance.toLocaleString('en-IN')}</span></p>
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
            <Card className="max-w-md w-full p-6 relative text-center">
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
              <p className="text-xs text-zinc-450 dark:text-zinc-550 mb-6">Payment receipt has been generated successfully.</p>
              
              <div className="bg-zinc-50 dark:bg-zinc-805 p-4 rounded-lg border border-zinc-150 dark:border-zinc-800 text-left space-y-2.5 text-xs mb-6">
                <p className="text-zinc-500 flex justify-between">Receipt No: <span className="font-semibold text-zinc-800 dark:text-white font-mono">{paymentReceiptData.paymentId}</span></p>
                <p className="text-zinc-500 flex justify-between">Customer: <span className="font-semibold text-zinc-800 dark:text-white">{selectedInvoice.invoice.customerId?.name}</span></p>
                <p className="text-zinc-500 flex justify-between">Amount Received: <span className="font-bold text-emerald-650 dark:text-emerald-400 font-mono">₹{paymentReceiptData.amount.toLocaleString('en-IN')}</span></p>
                <p className="text-zinc-500 flex justify-between">Payment Method: <span className="font-semibold text-zinc-800 dark:text-white">{paymentReceiptData.paymentMethod}</span></p>
                <p className="text-zinc-500 flex justify-between">Reference: <span className="font-semibold text-zinc-800 dark:text-white font-mono">{paymentReceiptData.transactionRef || '-'}</span></p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button 
                  variant="success" 
                  onClick={() => handleReceiptWhatsAppShare(paymentReceiptData)}
                  className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs border-transparent w-full"
                >
                  <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.42 9.864-9.858.002-2.635-1.022-5.11-2.884-6.974C16.592 1.909 14.119.884 11.487.884 6.05 1.884 1.625 6.305 1.62 11.742c-.001 1.754.463 3.467 1.341 4.966L1.875 21.8l5.244-1.378-.472-.268z" />
                  </svg>
                  <span>Share WhatsApp</span>
                </Button>
                <Button 
                  variant="secondary" 
                  onClick={() => handleReceiptSmsShare(paymentReceiptData)}
                  className="gap-1.5 w-full"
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
