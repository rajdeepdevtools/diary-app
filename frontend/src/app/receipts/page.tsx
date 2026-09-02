'use client';
// cspell:ignore Anurudh Khanjahanpur Manpur Anupriya

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Navigation } from '../../components/Navigation';
import { getPayments } from '../../services/payment.service';
import { getSales } from '../../services/sale.service';
import { getCustomers } from '../../services/customer.service';
import { 
  Printer, 
  Search, 
  FileText, 
  MessageCircle, 
  Eye, 
  X, 
  CheckCircle2, 
  DollarSign, 
  CreditCard, 
  ShoppingBag,
  Calendar,
  Share2,
  Receipt
} from 'lucide-react';
import { PrintHeader } from '../../components/PrintHeader';
import { Card, Button, Input, Badge, TableContainer, TableHeader, TableBody, TableRow, TableHeaderCell, TableCell } from '../../components/ui';

function ReceiptsContent() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<'payments' | 'sales'>('payments');
  const [payments, setPayments] = useState<any[]>([]);
  const [sales, setSales] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [paymentModeFilter, setPaymentModeFilter] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Selected receipt for modal / printing
  const [selectedReceipt, setSelectedReceipt] = useState<any>(null);
  const [receiptType, setReceiptType] = useState<'payment' | 'sale'>('payment');
  const [printFormat, setPrintFormat] = useState<'standard' | 'thermal'>('standard');

  const loadData = async () => {
    setLoading(true);
    try {
      const [payRes, salesRes, custRes] = await Promise.all([
        getPayments(),
        getSales(),
        getCustomers({ limit: 1000 })
      ]);
      setPayments(payRes?.data || []);
      setSales(salesRes?.data || []);
      setCustomers(custRes?.data || []);
    } catch (err) {
      console.error('Error loading receipts data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle URL query (e.g. ?type=sales or ?id=...)
  useEffect(() => {
    const typeParam = searchParams.get('type');
    if (typeParam === 'sales') {
      setActiveTab('sales');
    }
  }, [searchParams]);

  // Filtering Payment Receipts
  const filteredPayments = payments.filter((p) => {
    const q = search.trim().toLowerCase();
    const matchesSearch = !q || 
      p.paymentId?.toLowerCase().includes(q) ||
      p.customerId?.name?.toLowerCase().includes(q) ||
      p.customerId?.customerId?.toLowerCase().includes(q) ||
      p.customerId?.mobile?.includes(q) ||
      p.transactionRef?.toLowerCase().includes(q);

    const matchesMode = paymentModeFilter === 'ALL' || p.paymentMethod === paymentModeFilter;
    
    let matchesDate = true;
    if (startDate) {
      matchesDate = matchesDate && new Date(p.date) >= new Date(startDate);
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      matchesDate = matchesDate && new Date(p.date) <= end;
    }

    return matchesSearch && matchesMode && matchesDate;
  });

  // Filtering Sales Receipts
  const filteredSales = sales.filter((s) => {
    const q = search.trim().toLowerCase();
    const matchesSearch = !q ||
      s.invoiceNumber?.toLowerCase().includes(q) ||
      s.buyerName?.toLowerCase().includes(q) ||
      s.buyerMobile?.includes(q) ||
      s.customerId?.name?.toLowerCase().includes(q) ||
      s.customerId?.customerId?.toLowerCase().includes(q);

    const matchesMode = paymentModeFilter === 'ALL' || s.paymentMode === paymentModeFilter;

    let matchesDate = true;
    if (startDate) {
      matchesDate = matchesDate && new Date(s.date) >= new Date(startDate);
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      matchesDate = matchesDate && new Date(s.date) <= end;
    }

    return matchesSearch && matchesMode && matchesDate;
  });

  const handleWhatsAppPaymentShare = (p: any) => {
    const phone = p.customerId?.mobile || '';
    const cleanPhone = phone.length === 10 ? `91${phone}` : phone;
    const customerName = p.customerId?.name || 'Customer';
    const amount = p.amount;
    const method = p.paymentMethod;
    const ref = p.transactionRef || 'N/A';
    const payId = p.paymentId;
    const date = new Date(p.date).toLocaleDateString('en-GB');

    const text = `*ANUPRIYA SABAR DAIRY & PANSHUAHAR KENDRA*\nKhanjahanpur, Manpur, Gaya (Mob: 8651693758)\n\n*OFFICIAL PAYMENT RECEIPT*\n------------------------------\nReceipt No: *${payId}*\nDate: *${date}*\nCustomer: *${customerName}*\nAmount Received: *₹${amount.toLocaleString('en-IN')}*\nPayment Mode: *${method}*\nTxn/Ref ID: *${ref}*\n------------------------------\nThank you for your payment!`;

    const whatsappUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleWhatsAppSaleShare = (s: any) => {
    const phone = s.buyerMobile || s.customerId?.mobile || '';
    const cleanPhone = phone.length === 10 ? `91${phone}` : phone;
    const customerName = s.buyerName || s.customerId?.name || 'Customer';
    const amount = s.totalAmount;
    const invoiceNum = s.invoiceNumber;
    const date = new Date(s.date).toLocaleDateString('en-GB');
    const itemsList = s.items.map((i: any) => `• ${i.itemName} (${i.quantity} ${i.unit}) @ ₹${i.rate} = ₹${i.amount}`).join('\n');

    const text = `*ANUPRIYA SABAR DAIRY & PANSHUAHAR KENDRA*\nKhanjahanpur, Manpur, Gaya (Mob: 8651693758)\n\n*SALES BILL / CASH MEMO*\n------------------------------\nBill No: *${invoiceNum}*\nDate: *${date}*\nCustomer: *${customerName}*\n\n*Items Purchased*:\n${itemsList}\n\n*Total Amount: ₹${amount.toLocaleString('en-IN')}*\nPayment Mode: *${s.paymentMode}*\n------------------------------\nThank you for your visit!`;

    const whatsappUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, '_blank');
  };

  const openPaymentReceipt = (p: any) => {
    setSelectedReceipt(p);
    setReceiptType('payment');
  };

  const openSaleReceipt = (s: any) => {
    setSelectedReceipt(s);
    setReceiptType('sale');
  };

  // Stats calculation
  const totalPaymentSum = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
  const totalCashPayments = payments.filter(p => p.paymentMethod === 'Cash').reduce((sum, p) => sum + (p.amount || 0), 0);
  const totalOnlinePayments = payments.filter(p => p.paymentMethod === 'UPI' || p.paymentMethod === 'Bank Transfer').reduce((sum, p) => sum + (p.amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-heading flex items-center gap-2">
            <Receipt className="h-6 w-6 text-blue-600" /> Receipts & Vouchers Hub
          </h1>
          <p className="text-zinc-500 text-sm">Print official cash memos, payment receipts, and send WhatsApp vouchers</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => window.print()} className="gap-2 text-xs sm:text-sm">
            <Printer className="h-4 w-4" /> Print Registry
          </Button>
        </div>
      </div>

      <PrintHeader />

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
        <Card className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Total Receipts Issued</p>
          <p className="text-2xl font-extrabold text-zinc-900 dark:text-white mt-1">{payments.length + sales.length}</p>
          <p className="text-xs text-zinc-500 mt-0.5">{payments.length} Payments • {sales.length} Sales</p>
        </Card>

        <Card className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Total Payments Collected</p>
          <p className="text-2xl font-extrabold text-emerald-600 font-mono mt-1">₹{totalPaymentSum.toLocaleString('en-IN')}</p>
          <p className="text-xs text-zinc-500 mt-0.5">Payment receipts</p>
        </Card>

        <Card className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Cash Receipts</p>
          <p className="text-2xl font-extrabold text-blue-600 font-mono mt-1">₹{totalCashPayments.toLocaleString('en-IN')}</p>
          <p className="text-xs text-zinc-500 mt-0.5">Physical cash collected</p>
        </Card>

        <Card className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">UPI / Online Receipts</p>
          <p className="text-2xl font-extrabold text-purple-600 font-mono mt-1">₹{totalOnlinePayments.toLocaleString('en-IN')}</p>
          <p className="text-xs text-zinc-500 mt-0.5">Direct bank / QR receipts</p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-zinc-200 dark:border-zinc-800 print:hidden">
        <button
          onClick={() => setActiveTab('payments')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'payments'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
          }`}
        >
          <CreditCard className="h-4 w-4" /> Payment Receipts ({filteredPayments.length})
        </button>
        <button
          onClick={() => setActiveTab('sales')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === 'sales'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
          }`}
        >
          <ShoppingBag className="h-4 w-4" /> Sales Bills / Memos ({filteredSales.length})
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 shadow-xs print:hidden">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search receipt no, customer, mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <select
            value={paymentModeFilter}
            onChange={(e) => setPaymentModeFilter(e.target.value)}
            className="w-full py-2 px-3 text-sm rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="ALL">All Payment Modes</option>
            <option value="Cash">Cash</option>
            <option value="UPI">UPI</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="Credit / Khata">Credit / Khata</option>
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

      {/* Tab 1: Payment Receipts Table */}
      {activeTab === 'payments' && (
        <div>
          <div className="hidden md:block">
            <TableContainer>
              <TableHeader>
                <TableRow>
                  <TableHeaderCell>Receipt No</TableHeaderCell>
                  <TableHeaderCell>Date</TableHeaderCell>
                  <TableHeaderCell>Customer Name</TableHeaderCell>
                  <TableHeaderCell>Payment Mode</TableHeaderCell>
                  <TableHeaderCell>Reference ID</TableHeaderCell>
                  <TableHeaderCell className="text-right">Amount Received</TableHeaderCell>
                  <TableHeaderCell className="text-right print:hidden">Receipt Actions</TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-zinc-400">
                      No payment receipts found matching the filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPayments.map((p) => (
                    <TableRow key={p._id}>
                      <TableCell className="font-mono text-xs font-bold text-blue-600">{p.paymentId}</TableCell>
                      <TableCell className="text-xs text-zinc-600 dark:text-zinc-300">
                        {new Date(p.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-semibold text-zinc-900 dark:text-white">{p.customerId?.name || 'Direct Customer'}</p>
                          <p className="text-[11px] text-zinc-400 font-mono">{p.customerId?.customerId} • {p.customerId?.mobile}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            p.paymentMethod === 'UPI' ? 'success' :
                            p.paymentMethod === 'Bank Transfer' ? 'info' :
                            p.paymentMethod === 'Cash' ? 'neutral' : 'warning'
                          }
                        >
                          {p.paymentMethod}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-zinc-500">{p.transactionRef || '-'}</TableCell>
                      <TableCell className="text-right font-mono font-bold text-emerald-600 text-sm">
                        ₹{Math.floor(p.amount).toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell className="text-right space-x-1 print:hidden">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openPaymentReceipt(p)}
                          className="gap-1 text-xs"
                          title="View / Print Official Receipt"
                        >
                          <Printer className="h-3.5 w-3.5" /> Receipt
                        </Button>
                        <button
                          onClick={() => handleWhatsAppPaymentShare(p)}
                          title="Share on WhatsApp"
                          className="p-1.5 hover:bg-green-50 dark:hover:bg-green-950/20 text-green-600 rounded-lg transition"
                        >
                          <MessageCircle className="h-4.5 w-4.5" />
                        </button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </TableContainer>
          </div>

          {/* Mobile Payment Cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden print:hidden">
            {filteredPayments.map((p) => (
              <Card key={p._id} className="p-4 space-y-3 select-none">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white font-heading">
                      {p.customerId?.name || 'Direct Customer'}
                    </h4>
                    <p className="text-[10px] text-zinc-400 font-mono mt-0.5">{p.paymentId} • {new Date(p.date).toLocaleDateString('en-GB')}</p>
                  </div>
                  <span className="text-sm font-extrabold text-emerald-600 font-mono">
                    ₹{Math.floor(p.amount).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex justify-between items-center text-xs pt-2 border-t border-zinc-100 dark:border-zinc-800">
                  <Badge variant={p.paymentMethod === 'UPI' ? 'success' : 'neutral'}>{p.paymentMethod}</Badge>
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => openPaymentReceipt(p)} className="text-xs py-1 px-2.5">
                      <Printer className="h-3 w-3 mr-1" /> View Receipt
                    </Button>
                    <button
                      onClick={() => handleWhatsAppPaymentShare(p)}
                      className="p-1.5 bg-green-50 text-green-600 rounded-lg"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Sales Receipts Table */}
      {activeTab === 'sales' && (
        <div>
          <div className="hidden md:block">
            <TableContainer>
              <TableHeader>
                <TableRow>
                  <TableHeaderCell>Bill / Memo No</TableHeaderCell>
                  <TableHeaderCell>Date</TableHeaderCell>
                  <TableHeaderCell>Customer / Buyer</TableHeaderCell>
                  <TableHeaderCell>Items Summary</TableHeaderCell>
                  <TableHeaderCell>Payment Mode</TableHeaderCell>
                  <TableHeaderCell className="text-right">Bill Total</TableHeaderCell>
                  <TableHeaderCell className="text-right print:hidden">Bill Actions</TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSales.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-zinc-400">
                      No sales receipts found matching the filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSales.map((s) => (
                    <TableRow key={s._id}>
                      <TableCell className="font-mono text-xs font-bold text-indigo-600">{s.invoiceNumber}</TableCell>
                      <TableCell className="text-xs text-zinc-600 dark:text-zinc-300">
                        {new Date(s.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-semibold text-zinc-900 dark:text-white">
                            {s.buyerName || s.customerId?.name || 'Walk-in Buyer'}
                          </p>
                          <p className="text-[11px] text-zinc-400 font-mono">
                            {s.buyerMobile || s.customerId?.mobile || 'No Mobile'}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-zinc-600 dark:text-zinc-300 max-w-xs truncate">
                        {s.items?.map((i: any) => `${i.itemName} (${i.quantity} ${i.unit})`).join(', ')}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            s.paymentMode === 'UPI' ? 'success' :
                            s.paymentMode === 'Credit / Khata' ? 'warning' : 'neutral'
                          }
                        >
                          {s.paymentMode}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono font-bold text-zinc-900 dark:text-white text-sm">
                        ₹{Math.floor(s.totalAmount).toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell className="text-right space-x-1 print:hidden">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openSaleReceipt(s)}
                          className="gap-1 text-xs"
                          title="View / Print Official Sales Memo"
                        >
                          <Printer className="h-3.5 w-3.5" /> Cash Memo
                        </Button>
                        <button
                          onClick={() => handleWhatsAppSaleShare(s)}
                          title="Share on WhatsApp"
                          className="p-1.5 hover:bg-green-50 dark:hover:bg-green-950/20 text-green-600 rounded-lg transition"
                        >
                          <MessageCircle className="h-4.5 w-4.5" />
                        </button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </TableContainer>
          </div>

          {/* Mobile Sales Cards */}
          <div className="grid grid-cols-1 gap-3 md:hidden print:hidden">
            {filteredSales.map((s) => (
              <Card key={s._id} className="p-4 space-y-3 select-none">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white font-heading">
                      {s.buyerName || s.customerId?.name || 'Walk-in Buyer'}
                    </h4>
                    <p className="text-[10px] text-zinc-400 font-mono mt-0.5">{s.invoiceNumber} • {new Date(s.date).toLocaleDateString('en-GB')}</p>
                  </div>
                  <span className="text-sm font-extrabold text-zinc-900 dark:text-white font-mono">
                    ₹{Math.floor(s.totalAmount).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1">
                  {s.items?.map((i: any) => `${i.itemName} (${i.quantity} ${i.unit})`).join(', ')}
                </div>

                <div className="flex justify-between items-center text-xs pt-2 border-t border-zinc-100 dark:border-zinc-800">
                  <Badge variant={s.paymentMode === 'UPI' ? 'success' : s.paymentMode === 'Credit / Khata' ? 'warning' : 'neutral'}>{s.paymentMode}</Badge>
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => openSaleReceipt(s)} className="text-xs py-1 px-2.5">
                      <Printer className="h-3 w-3 mr-1" /> View Memo
                    </Button>
                    <button
                      onClick={() => handleWhatsAppSaleShare(s)}
                      className="p-1.5 bg-green-50 text-green-600 rounded-lg"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Official Printable Receipt & Voucher Modal */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/60 backdrop-blur-sm p-4 print:p-0 print:bg-transparent print:relative">
          <Card className="max-w-xl w-full p-6 relative max-h-[90vh] overflow-y-auto bg-white dark:bg-zinc-900 shadow-2xl print:max-w-none print:max-h-none print:shadow-none print:border-none print:p-0">
            {/* Modal Top Control Bar */}
            <div className="flex justify-between items-center pb-4 mb-4 border-b border-zinc-200 dark:border-zinc-800 print:hidden">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Format:</span>
                <button
                  type="button"
                  onClick={() => setPrintFormat('standard')}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg border transition ${
                    printFormat === 'standard' ? 'bg-blue-600 text-white border-blue-600' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
                  }`}
                >
                  Standard A4
                </button>
                <button
                  type="button"
                  onClick={() => setPrintFormat('thermal')}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg border transition ${
                    printFormat === 'thermal' ? 'bg-blue-600 text-white border-blue-600' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
                  }`}
                >
                  Thermal POS
                </button>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" onClick={() => window.print()} className="gap-1 text-xs">
                  <Printer className="h-3.5 w-3.5" /> Print
                </Button>
                {receiptType === 'payment' ? (
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => handleWhatsAppPaymentShare(selectedReceipt)}
                    className="gap-1 text-xs bg-emerald-600 hover:bg-emerald-700 text-white border-transparent"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                  </Button>
                ) : (
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => handleWhatsAppSaleShare(selectedReceipt)}
                    className="gap-1 text-xs bg-emerald-600 hover:bg-emerald-700 text-white border-transparent"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                  </Button>
                )}
                <button
                  onClick={() => setSelectedReceipt(null)}
                  className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-400"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Receipt Content — Payment Type */}
            {receiptType === 'payment' && (
              <div className={printFormat === 'thermal' ? 'max-w-xs mx-auto text-xs font-mono border border-dashed border-zinc-300 p-4 text-black bg-white' : 'space-y-6 text-zinc-900 dark:text-zinc-100 print:text-black'}>
                {/* Header */}
                <div className="text-center border-b-2 border-zinc-900 pb-4">
                  <h2 className="text-xl font-black text-zinc-900 dark:text-white print:text-black uppercase tracking-tight">ANUPRIYA SABAR DAIRY</h2>
                  <p className="text-xs font-bold text-zinc-700 dark:text-zinc-300 print:text-black uppercase tracking-wider">& PANSHUAHAR KENDRA</p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 print:text-black mt-1">Khanjahanpur, Near Petrol Tank, Manpur, Gaya - 823003, Bihar</p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 print:text-black font-semibold">Mob: 8651693758 • Owner: Anurudh Kumar</p>
                  <div className="inline-block mt-2 px-3 py-0.5 bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-widest rounded-full print:border print:border-black">
                    Official Payment Voucher
                  </div>
                </div>

                {/* Details */}
                <div className="grid grid-cols-2 gap-3 text-xs py-2">
                  <div>
                    <span className="text-zinc-500 print:text-black block text-[10px] uppercase font-bold">Receipt No</span>
                    <span className="font-mono font-bold text-zinc-900 dark:text-white print:text-black text-sm">{selectedReceipt.paymentId}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-zinc-500 print:text-black block text-[10px] uppercase font-bold">Payment Date</span>
                    <span className="font-mono font-semibold text-zinc-900 dark:text-white print:text-black">
                      {new Date(selectedReceipt.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500 print:text-black block text-[10px] uppercase font-bold">Customer Name</span>
                    <span className="font-bold text-zinc-900 dark:text-white print:text-black">{selectedReceipt.customerId?.name || 'Direct Customer'}</span>
                    <p className="text-[11px] text-zinc-500 print:text-black font-mono">{selectedReceipt.customerId?.customerId} • {selectedReceipt.customerId?.mobile}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-zinc-500 print:text-black block text-[10px] uppercase font-bold">Payment Mode</span>
                    <span className="font-bold text-zinc-900 dark:text-white print:text-black">{selectedReceipt.paymentMethod}</span>
                    {selectedReceipt.transactionRef && (
                      <p className="text-[10px] text-zinc-500 print:text-black font-mono">Ref: {selectedReceipt.transactionRef}</p>
                    )}
                  </div>
                </div>

                {/* Amount Banner */}
                <div className="p-4 bg-zinc-100 dark:bg-zinc-800 print:bg-zinc-100 rounded-xl border border-zinc-200 dark:border-zinc-700 text-center my-3">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider block">Total Amount Received</span>
                  <span className="text-2xl font-black font-mono text-emerald-700 dark:text-emerald-400 print:text-black">
                    ₹{Math.floor(selectedReceipt.amount).toLocaleString('en-IN')}
                  </span>
                </div>

                {selectedReceipt.notes && (
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 print:text-black italic">Note: {selectedReceipt.notes}</p>
                )}

                {/* Footer Signatures */}
                <div className="flex justify-between items-end pt-8 mt-6 border-t border-zinc-300 text-xs">
                  <div className="text-center">
                    <div className="w-32 border-b border-zinc-400 mb-1"></div>
                    <p className="text-[10px] font-semibold text-zinc-600 print:text-black">Customer Signature</p>
                  </div>
                  <div className="text-center">
                    <div className="w-32 border-b border-zinc-400 mb-1"></div>
                    <p className="text-[10px] font-bold text-zinc-900 print:text-black">Authorized Signatory (Dairy)</p>
                  </div>
                </div>
              </div>
            )}

            {/* Receipt Content — Sales Bill Type */}
            {receiptType === 'sale' && (
              <div className={printFormat === 'thermal' ? 'max-w-xs mx-auto text-xs font-mono border border-dashed border-zinc-300 p-4 text-black bg-white' : 'space-y-6 text-zinc-900 dark:text-zinc-100 print:text-black'}>
                {/* Header */}
                <div className="text-center border-b-2 border-zinc-900 pb-4">
                  <h2 className="text-xl font-black text-zinc-900 dark:text-white print:text-black uppercase tracking-tight">ANUPRIYA SABAR DAIRY</h2>
                  <p className="text-xs font-bold text-zinc-700 dark:text-zinc-300 print:text-black uppercase tracking-wider">& PANSHUAHAR KENDRA</p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 print:text-black mt-1">Khanjahanpur, Near Petrol Tank, Manpur, Gaya - 823003, Bihar</p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 print:text-black font-semibold">Mob: 8651693758 • Owner: Anurudh Kumar</p>
                  <div className="inline-block mt-2 px-3 py-0.5 bg-zinc-900 text-white text-[10px] font-bold uppercase tracking-widest rounded-full print:border print:border-black">
                    Retail Cash Memo / Bill
                  </div>
                </div>

                {/* Details */}
                <div className="grid grid-cols-2 gap-3 text-xs py-2">
                  <div>
                    <span className="text-zinc-500 print:text-black block text-[10px] uppercase font-bold">Invoice / Bill No</span>
                    <span className="font-mono font-bold text-zinc-900 dark:text-white print:text-black text-sm">{selectedReceipt.invoiceNumber}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-zinc-500 print:text-black block text-[10px] uppercase font-bold">Bill Date</span>
                    <span className="font-mono font-semibold text-zinc-900 dark:text-white print:text-black">
                      {new Date(selectedReceipt.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500 print:text-black block text-[10px] uppercase font-bold">Buyer / Customer</span>
                    <span className="font-bold text-zinc-900 dark:text-white print:text-black">{selectedReceipt.buyerName || selectedReceipt.customerId?.name || 'Walk-in Buyer'}</span>
                    <p className="text-[11px] text-zinc-500 print:text-black font-mono">{selectedReceipt.buyerMobile || selectedReceipt.customerId?.mobile || '-'}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-zinc-500 print:text-black block text-[10px] uppercase font-bold">Payment Mode</span>
                    <span className="font-bold text-zinc-900 dark:text-white print:text-black">{selectedReceipt.paymentMode}</span>
                  </div>
                </div>

                {/* Items Table */}
                <table className="min-w-full text-xs divide-y divide-zinc-200">
                  <thead>
                    <tr className="font-bold text-zinc-700 dark:text-zinc-300 print:text-black uppercase tracking-wider text-[10px]">
                      <th className="py-2 text-left">Item Description</th>
                      <th className="py-2 text-center">Qty</th>
                      <th className="py-2 text-right">Rate</th>
                      <th className="py-2 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 font-mono">
                    {selectedReceipt.items?.map((item: any, idx: number) => (
                      <tr key={idx}>
                        <td className="py-1.5 font-sans font-medium text-zinc-900 dark:text-white print:text-black">{item.itemName}</td>
                        <td className="py-1.5 text-center text-zinc-700 dark:text-zinc-300 print:text-black">{item.quantity} {item.unit}</td>
                        <td className="py-1.5 text-right text-zinc-700 dark:text-zinc-300 print:text-black">₹{item.rate}</td>
                        <td className="py-1.5 text-right font-bold text-zinc-900 dark:text-white print:text-black">₹{item.amount.toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Bill Total */}
                <div className="p-3 bg-zinc-100 dark:bg-zinc-800 print:bg-zinc-100 rounded-xl border border-zinc-200 dark:border-zinc-700 flex justify-between items-center my-3">
                  <span className="text-xs text-zinc-700 dark:text-zinc-300 print:text-black uppercase font-bold tracking-wider">Grand Total</span>
                  <span className="text-xl font-black font-mono text-zinc-900 dark:text-white print:text-black">
                    ₹{Math.floor(selectedReceipt.totalAmount).toLocaleString('en-IN')}
                  </span>
                </div>

                {/* Footer Signatures */}
                <div className="flex justify-between items-end pt-6 mt-4 border-t border-zinc-300 text-xs">
                  <div className="text-center">
                    <div className="w-28 border-b border-zinc-400 mb-1"></div>
                    <p className="text-[10px] font-semibold text-zinc-600 print:text-black">Customer</p>
                  </div>
                  <div className="text-center">
                    <div className="w-28 border-b border-zinc-400 mb-1"></div>
                    <p className="text-[10px] font-bold text-zinc-900 print:text-black">For Anupriya Dairy</p>
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}

export default function ReceiptsPage() {
  return (
    <Navigation>
      <Suspense fallback={<div className="p-8 text-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div></div>}>
        <ReceiptsContent />
      </Suspense>
    </Navigation>
  );
}
