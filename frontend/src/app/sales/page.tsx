'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Navigation } from '../../components/Navigation';
import { getSales, createSale, deleteSale, SaleRecord, SaleItem } from '../../services/sale.service';
import { getCustomers, Customer } from '../../services/customer.service';
import { 
  ShoppingBag, 
  Plus, 
  Trash2, 
  Printer, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  CreditCard, 
  Layers, 
  Calendar, 
  DollarSign, 
  FileText, 
  User, 
  Clock, 
  X,
  Store,
  Sparkles
} from 'lucide-react';
import { Card, Button, Input, Badge, TableContainer, TableHeader, TableRow, TableHeaderCell, TableBody, TableCell } from '../../components/ui';
import { PrintHeader } from '../../components/PrintHeader';

const PRESET_ITEMS = [
  { name: 'Sudha Dana Cattle Feed (50kg)', category: 'Cattle Feed (Panshuahar)', unit: 'Bags', defaultRate: 1450 },
  { name: 'Mustard Khali / Cake (50kg)', category: 'Cattle Feed (Panshuahar)', unit: 'Bags', defaultRate: 1650 },
  { name: 'Wheat Bran / Chuni (40kg)', category: 'Cattle Feed (Panshuahar)', unit: 'Bags', defaultRate: 1100 },
  { name: 'Mineral Mixture (1kg)', category: 'Cattle Feed (Panshuahar)', unit: 'Packets', defaultRate: 220 },
  { name: 'Fresh Pure Ghee (1L)', category: 'Dairy Sweets / Ghee', unit: 'Litres', defaultRate: 650 },
  { name: 'Fresh Paneer (1kg)', category: 'Milk Products', unit: 'Kg', defaultRate: 360 },
  { name: 'Fresh Curd / Dahi (1kg)', category: 'Milk Products', unit: 'Kg', defaultRate: 80 },
  { name: 'Bottled Milk (1L)', category: 'Milk Products', unit: 'Litres', defaultRate: 60 }
];

export default function SalesPage() {
  const [activeTab, setActiveTab] = useState<'pos' | 'history'>('pos');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // POS Form State
  const [buyerType, setBuyerType] = useState<'registered' | 'walkin'>('registered');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [walkinName, setWalkinName] = useState('');
  const [walkinMobile, setWalkinMobile] = useState('');
  const [saleDate, setSaleDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMode, setPaymentMode] = useState<'Cash' | 'UPI' | 'Credit / Khata' | 'Bank Transfer'>('Cash');
  const [saleNotes, setSaleNotes] = useState('');

  // Cart items
  const [items, setItems] = useState<Array<{
    itemName: string;
    category: any;
    quantity: number;
    unit: any;
    rate: number;
    amount: number;
  }>>([
    {
      itemName: 'Sudha Dana Cattle Feed (50kg)',
      category: 'Cattle Feed (Panshuahar)',
      quantity: 1,
      unit: 'Bags',
      rate: 1450,
      amount: 1450
    }
  ]);

  // Printable Bill Modal
  const [selectedBill, setSelectedBill] = useState<SaleRecord | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [custRes, salesRes] = await Promise.all([
        getCustomers(),
        getSales()
      ]);
      setCustomers(custRes.data || []);
      setSales(salesRes.data || []);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddItem = (preset?: typeof PRESET_ITEMS[0]) => {
    if (preset) {
      setItems(prev => [
        ...prev,
        {
          itemName: preset.name,
          category: preset.category,
          quantity: 1,
          unit: preset.unit,
          rate: preset.defaultRate,
          amount: preset.defaultRate
        }
      ]);
    } else {
      setItems(prev => [
        ...prev,
        {
          itemName: '',
          category: 'Cattle Feed (Panshuahar)',
          quantity: 1,
          unit: 'Bags',
          rate: 0,
          amount: 0
        }
      ]);
    }
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    setItems(prev => {
      const next = [...prev];
      const current = { ...next[index], [field]: value };
      
      if (field === 'quantity' || field === 'rate') {
        const qty = Number(field === 'quantity' ? value : current.quantity) || 0;
        const rate = Number(field === 'rate' ? value : current.rate) || 0;
        current.amount = Math.floor(qty * rate);
      }

      next[index] = current;
      return next;
    });
  };

  const calculateTotal = () => {
    return items.reduce((sum, it) => sum + (Number(it.amount) || 0), 0);
  };

  const handleSubmitSale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || !items.some(i => i.itemName.trim())) {
      setFeedback({ type: 'error', message: 'Please add valid item details.' });
      return;
    }

    if (buyerType === 'registered' && !selectedCustomerId) {
      setFeedback({ type: 'error', message: 'Please select a registered customer.' });
      return;
    }

    try {
      setSubmitting(true);
      setFeedback(null);

      const payload = {
        customerId: buyerType === 'registered' ? selectedCustomerId : undefined,
        customerName: buyerType === 'walkin' ? (walkinName.trim() || 'Walk-in Cash Buyer') : undefined,
        customerMobile: buyerType === 'walkin' ? walkinMobile.trim() : undefined,
        date: saleDate,
        paymentMode,
        notes: saleNotes,
        items: items.map(i => ({
          itemName: i.itemName,
          category: i.category,
          quantity: Number(i.quantity) || 1,
          unit: i.unit,
          rate: Number(i.rate) || 0
        }))
      };

      const res = await createSale(payload);
      setFeedback({ type: 'success', message: res.message || '🎉 Sale recorded successfully!' });
      
      // Auto open print modal for convenience
      setSelectedBill(res.data);

      // Reset form
      setItems([
        {
          itemName: 'Sudha Dana Cattle Feed (50kg)',
          category: 'Cattle Feed (Panshuahar)',
          quantity: 1,
          unit: 'Bags',
          rate: 1450,
          amount: 1450
        }
      ]);
      setWalkinName('');
      setWalkinMobile('');
      setSaleNotes('');
      
      // Reload sales list
      loadData();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.response?.data?.message || err.message || 'Failed to save sale.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to cancel / delete this sale receipt?')) return;
    try {
      await deleteSale(id);
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete sale');
    }
  };

  // Metrics calculations
  const totalSalesAmount = sales.reduce((sum, s) => sum + s.totalAmount, 0);
  const todayStr = new Date().toISOString().split('T')[0];
  const todaySalesAmount = sales
    .filter(s => s.date.startsWith(todayStr))
    .reduce((sum, s) => sum + s.totalAmount, 0);
  const creditSalesAmount = sales
    .filter(s => s.paymentMode === 'Credit / Khata')
    .reduce((sum, s) => sum + s.totalAmount, 0);
  const paidSalesAmount = totalSalesAmount - creditSalesAmount;

  // Filtered sales history
  const filteredSales = sales.filter(s => {
    const matchesSearch = 
      s.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.items.some(i => i.itemName.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesPayment = paymentFilter === 'ALL' || s.paymentMode === paymentFilter;

    let matchesDate = true;
    if (startDate && new Date(s.date) < new Date(startDate)) matchesDate = false;
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      if (new Date(s.date) > end) matchesDate = false;
    }

    return matchesSearch && matchesPayment && matchesDate;
  });

  return (
    <Navigation>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-heading flex items-center gap-2.5">
              <Store className="w-7 h-7 text-blue-600 dark:text-blue-400" />
              Sales & Cattle Feed (Panshuahar) Billing
            </h1>
            <p className="text-zinc-500 text-sm">
              Create product & cattle feed bills, POS cash sales, and credit khata vouchers
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('pos')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition flex items-center gap-2 ${
                activeTab === 'pos'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200'
              }`}
            >
              <Plus className="w-4 h-4" /> New Sale / POS
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition flex items-center gap-2 ${
                activeTab === 'history'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200'
              }`}
            >
              <FileText className="w-4 h-4" /> Sales Register ({sales.length})
            </button>
          </div>
        </div>

        {/* Top Summary Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
          <Card className="p-4 bg-gradient-to-br from-blue-500/10 to-indigo-500/5 border-blue-500/20">
            <p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase font-bold tracking-wider">Gross Product Sales</p>
            <h3 className="text-2xl font-black text-blue-600 dark:text-blue-400 font-mono mt-1">
              ₹{totalSalesAmount.toLocaleString('en-IN')}
            </h3>
            <span className="text-[10px] text-zinc-400 font-semibold">{sales.length} total bills recorded</span>
          </Card>

          <Card className="p-4 bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border-emerald-500/20">
            <p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase font-bold tracking-wider">Today's Sales</p>
            <h3 className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono mt-1">
              ₹{todaySalesAmount.toLocaleString('en-IN')}
            </h3>
            <span className="text-[10px] text-zinc-400 font-semibold">Today's real-time collections</span>
          </Card>

          <Card className="p-4 bg-gradient-to-br from-purple-500/10 to-pink-500/5 border-purple-500/20">
            <p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase font-bold tracking-wider">Cash / UPI Paid</p>
            <h3 className="text-2xl font-black text-purple-600 dark:text-purple-400 font-mono mt-1">
              ₹{paidSalesAmount.toLocaleString('en-IN')}
            </h3>
            <span className="text-[10px] text-zinc-400 font-semibold">Instant cleared payments</span>
          </Card>

          <Card className="p-4 bg-gradient-to-br from-amber-500/10 to-orange-500/5 border-amber-500/20">
            <p className="text-xs text-zinc-500 dark:text-zinc-400 uppercase font-bold tracking-wider">Khata / Credit Sales</p>
            <h3 className="text-2xl font-black text-amber-600 dark:text-amber-400 font-mono mt-1">
              ₹{creditSalesAmount.toLocaleString('en-IN')}
            </h3>
            <span className="text-[10px] text-zinc-400 font-semibold">Synced with Customer Khata</span>
          </Card>
        </div>

        {/* Feedback alert */}
        {feedback && (
          <div className={`p-4 rounded-xl border flex items-center justify-between gap-3 text-xs font-semibold print:hidden ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 text-emerald-800 dark:text-emerald-300'
              : 'bg-red-50 dark:bg-red-950/40 border-red-300 text-red-800 dark:text-red-300'
          }`}>
            <div className="flex items-center gap-2">
              {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              <span>{feedback.message}</span>
            </div>
            <button onClick={() => setFeedback(null)} className="text-zinc-400 hover:text-zinc-600">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* TAB 1: POS & New Bill */}
        {activeTab === 'pos' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 print:hidden">
            {/* Left 2 Cols: Item Selector & Cart */}
            <div className="lg:col-span-2 space-y-6">
              {/* Quick Presets Bar */}
              <Card className="p-4 space-y-3">
                <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  Quick Item Presets (Click to Add)
                </p>
                <div className="flex flex-wrap gap-2">
                  {PRESET_ITEMS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleAddItem(preset)}
                      className="px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-blue-50 dark:hover:bg-blue-900/30 text-zinc-700 dark:text-zinc-300 text-xs font-semibold border border-zinc-200 dark:border-zinc-700 hover:border-blue-500 transition text-left"
                    >
                      <span>{preset.name}</span>
                      <span className="ml-1 text-blue-600 dark:text-blue-400 font-mono font-bold">₹{preset.defaultRate}</span>
                    </button>
                  ))}
                </div>
              </Card>

              {/* Items Billing Table */}
              <Card className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-zinc-900 dark:text-white font-heading flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-blue-600" />
                    Billed Items / Products
                  </h2>
                  <Button variant="secondary" size="sm" onClick={() => handleAddItem()} className="gap-1 text-xs">
                    <Plus className="w-3.5 h-3.5" /> Add Custom Item
                  </Button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 uppercase tracking-wider">
                        <th className="pb-2 font-bold">Item Description</th>
                        <th className="pb-2 font-bold w-28">Category</th>
                        <th className="pb-2 font-bold w-20">Qty</th>
                        <th className="pb-2 font-bold w-20">Unit</th>
                        <th className="pb-2 font-bold w-24">Rate (₹)</th>
                        <th className="pb-2 font-bold w-24 text-right">Amount (₹)</th>
                        <th className="pb-2 w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                      {items.map((item, idx) => (
                        <tr key={idx} className="group">
                          <td className="py-2.5 pr-2">
                            <input
                              type="text"
                              required
                              placeholder="Product / Item Name"
                              value={item.itemName}
                              onChange={(e) => handleItemChange(idx, 'itemName', e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                          </td>
                          <td className="py-2.5 pr-2">
                            <select
                              value={item.category}
                              onChange={(e) => handleItemChange(idx, 'category', e.target.value)}
                              className="w-full px-2 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                            >
                              <option value="Cattle Feed (Panshuahar)">Cattle Feed</option>
                              <option value="Milk Products">Milk Products</option>
                              <option value="Dairy Sweets / Ghee">Ghee / Sweets</option>
                              <option value="General">General</option>
                            </select>
                          </td>
                          <td className="py-2.5 pr-2">
                            <input
                              type="number"
                              min="0.1"
                              step="any"
                              value={item.quantity}
                              onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                              className="w-full px-2 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white text-xs font-mono font-bold text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                          </td>
                          <td className="py-2.5 pr-2">
                            <select
                              value={item.unit}
                              onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                              className="w-full px-1.5 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                            >
                              <option value="Bags">Bags</option>
                              <option value="Kg">Kg</option>
                              <option value="Litres">L</option>
                              <option value="Pcs">Pcs</option>
                              <option value="Packets">Pkt</option>
                            </select>
                          </td>
                          <td className="py-2.5 pr-2">
                            <input
                              type="number"
                              min="0"
                              value={item.rate}
                              onChange={(e) => handleItemChange(idx, 'rate', e.target.value)}
                              className="w-full px-2 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white text-xs font-mono font-bold text-right focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                          </td>
                          <td className="py-2.5 pr-2 text-right font-mono font-bold text-zinc-900 dark:text-white">
                            ₹{item.amount.toLocaleString('en-IN')}
                          </td>
                          <td className="py-2.5 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(idx)}
                              disabled={items.length <= 1}
                              className="text-zinc-400 hover:text-red-500 disabled:opacity-30 transition p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-zinc-200 dark:border-zinc-800">
                  <span className="text-xs text-zinc-400 font-semibold">{items.length} item(s) in bill</span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-zinc-500 font-bold uppercase">Subtotal Amount:</span>
                    <span className="text-xl font-black font-mono text-blue-600 dark:text-blue-400">
                      ₹{calculateTotal().toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </Card>
            </div>

            {/* Right 1 Col: Customer & Payment Details */}
            <div className="space-y-6">
              <form onSubmit={handleSubmitSale} className="space-y-6">
                <Card className="p-6 space-y-4">
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white font-heading flex items-center gap-2">
                    <User className="w-4 h-4 text-blue-500" />
                    Customer & Billing Details
                  </h3>

                  {/* Buyer Type Toggle */}
                  <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setBuyerType('registered')}
                      className={`py-1.5 rounded-lg text-xs font-bold transition ${
                        buyerType === 'registered'
                          ? 'bg-white dark:bg-zinc-700 text-blue-600 dark:text-white shadow-xs'
                          : 'text-zinc-500'
                      }`}
                    >
                      Registered Khata
                    </button>
                    <button
                      type="button"
                      onClick={() => setBuyerType('walkin')}
                      className={`py-1.5 rounded-lg text-xs font-bold transition ${
                        buyerType === 'walkin'
                          ? 'bg-white dark:bg-zinc-700 text-blue-600 dark:text-white shadow-xs'
                          : 'text-zinc-500'
                      }`}
                    >
                      Walk-in Buyer
                    </button>
                  </div>

                  {buyerType === 'registered' ? (
                    <div className="space-y-2.5">
                      <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">
                          Select Customer / Farmer
                        </label>
                        <select
                          required
                          value={selectedCustomerId}
                          onChange={(e) => setSelectedCustomerId(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white text-xs font-semibold focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">-- Choose Customer --</option>
                          {customers.map((c) => (
                            <option key={c._id} value={c._id}>
                              {c.name} ({c.customerId}) - Khata Bal: ₹{c.outstandingBalance || 0}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Real-time Khata Balance Deduction Calculation Card */}
                      {selectedCustomerId && (() => {
                        const selCust = customers.find(c => c._id === selectedCustomerId);
                        const currentBal = Number(selCust?.outstandingBalance || 0);
                        const billTotal = calculateTotal();
                        const afterBal = currentBal - billTotal;
                        return (
                          <div className="p-3 bg-zinc-50 dark:bg-zinc-800/60 rounded-xl border border-zinc-200 dark:border-zinc-700/80 space-y-1.5 text-xs">
                            <div className="flex justify-between items-center text-zinc-600 dark:text-zinc-400 font-medium">
                              <span>Current Khata Balance:</span>
                              <span className="font-mono font-bold text-zinc-900 dark:text-white">
                                ₹{currentBal.toLocaleString('en-IN')}
                              </span>
                            </div>
                            {paymentMode === 'Credit / Khata' && (
                              <>
                                <div className="flex justify-between items-center text-red-600 dark:text-red-400 font-medium">
                                  <span>Bill Deduction Amount:</span>
                                  <span className="font-mono font-bold">- ₹{billTotal.toLocaleString('en-IN')}</span>
                                </div>
                                <div className="pt-1.5 border-t border-zinc-200 dark:border-zinc-700 flex justify-between items-center font-bold">
                                  <span className="text-zinc-700 dark:text-zinc-300">Khata Balance After Bill:</span>
                                  <span className={`font-mono text-sm ${afterBal >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                                    ₹{afterBal.toLocaleString('en-IN')}
                                  </span>
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">
                          Buyer / Customer Name
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Ramesh Kumar"
                          value={walkinName}
                          onChange={(e) => setWalkinName(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white text-xs font-semibold focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">
                          Buyer Mobile (Optional)
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. 9876543210"
                          value={walkinMobile}
                          onChange={(e) => setWalkinMobile(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white text-xs font-mono focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  )}

                  {/* Sale Date */}
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">
                      Sale Date
                    </label>
                    <input
                      type="date"
                      required
                      value={saleDate}
                      onChange={(e) => setSaleDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white text-xs focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Payment Mode */}
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">
                      Payment Mode
                    </label>
                    <select
                      value={paymentMode}
                      onChange={(e) => setPaymentMode(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white text-xs font-bold focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Credit / Khata">📒 Credit / Khata (Deduct from Customer Khata)</option>
                      <option value="Cash">💵 Cash (Direct Payment)</option>
                      <option value="UPI">📱 UPI / PhonePe / GPay (Online Paid)</option>
                      <option value="Bank Transfer">🏦 Bank Transfer (Paid)</option>
                    </select>

                    {paymentMode === 'Credit / Khata' ? (
                      <div className="mt-2 p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] font-semibold text-amber-800 dark:text-amber-300 flex items-start gap-2">
                        <span className="text-amber-600 font-bold">ℹ️</span>
                        <span>
                          ₹{calculateTotal().toLocaleString('en-IN')} will be <strong>deducted (-)</strong> from the customer's available Khata balance upon saving.
                        </span>
                      </div>
                    ) : (
                      <div className="mt-2 p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 flex items-start gap-2">
                        <span>✅</span>
                        <span>
                          Instant {paymentMode} settlement. Customer's khata balance will remain unchanged.
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">
                      Notes / Remarks (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 2 bags delivered to dairy"
                      value={saleNotes}
                      onChange={(e) => setSaleNotes(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white text-xs focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <Button
                      type="submit"
                      disabled={submitting || calculateTotal() <= 0}
                      className="w-full py-3 text-sm font-bold gap-2 shadow-md"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {submitting ? 'Generating Bill...' : `Save & Bill ₹${calculateTotal().toLocaleString('en-IN')}`}
                    </Button>
                  </div>
                </Card>
              </form>
            </div>
          </div>
        )}

        {/* TAB 2: Sales History & Register */}
        {activeTab === 'history' && (
          <Card className="p-6 space-y-6 print:hidden">
            {/* Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search invoice or customer..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <select
                  value={paymentFilter}
                  onChange={(e) => setPaymentFilter(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ALL">All Payment Modes</option>
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI / Online</option>
                  <option value="Credit / Khata">Credit / Khata</option>
                </select>
              </div>

              <div>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                  title="From Date"
                />
              </div>

              <div>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs text-zinc-900 dark:text-white"
                  title="To Date"
                />
              </div>
            </div>

            {/* History Table */}
            <TableContainer>
              <TableHeader>
                <TableRow>
                  <TableHeaderCell>Bill / Invoice No</TableHeaderCell>
                  <TableHeaderCell>Date</TableHeaderCell>
                  <TableHeaderCell>Customer</TableHeaderCell>
                  <TableHeaderCell>Items Summary</TableHeaderCell>
                  <TableHeaderCell>Payment Mode</TableHeaderCell>
                  <TableHeaderCell className="text-right">Total (₹)</TableHeaderCell>
                  <TableHeaderCell className="text-center">Actions</TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSales.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-zinc-400">
                      No sales records found matching the criteria.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSales.map((sale) => (
                    <TableRow key={sale._id}>
                      <TableCell className="font-mono font-bold text-xs text-blue-600 dark:text-blue-400">
                        {sale.invoiceNumber}
                      </TableCell>
                      <TableCell className="text-xs text-zinc-500 whitespace-nowrap">
                        {new Date(sale.date).toLocaleDateString('en-GB')}
                      </TableCell>
                      <TableCell className="font-semibold text-xs text-zinc-900 dark:text-white">
                        {sale.customerName}
                        {sale.customerId && (
                          <span className="block text-[10px] text-zinc-400 font-mono">
                            ID: {sale.customerId.customerId}
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-zinc-600 dark:text-zinc-300 max-w-xs truncate">
                        {sale.items.map(i => `${i.quantity}${i.unit} ${i.itemName}`).join(', ')}
                      </TableCell>
                      <TableCell>
                        <Badge variant={sale.paymentMode === 'Credit / Khata' ? 'warning' : 'success'} className="text-[10px]">
                          {sale.paymentMode}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono font-black text-sm text-zinc-900 dark:text-white">
                        ₹{sale.totalAmount.toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setSelectedBill(sale)}
                            className="p-1.5 text-zinc-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition"
                            title="Print Sales Bill"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(sale._id)}
                            className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
                            title="Cancel / Delete Sale"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </TableContainer>
          </Card>
        )}

        {/* PRINTABLE BILL RECEIPT MODAL & PRINT VIEW */}
        {selectedBill && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/60 backdrop-blur-sm p-4 print:p-0 print:static print:bg-white">
            <div className="bg-white dark:bg-zinc-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-zinc-200 dark:border-zinc-800 print:border-none print:shadow-none print:p-0">
              {/* Actions Header (hidden in print) */}
              <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800 print:hidden">
                <h3 className="font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <Printer className="w-5 h-5 text-blue-600" />
                  Sales Tax Bill / Receipt
                </h3>
                <div className="flex items-center gap-2">
                  <Button size="sm" onClick={() => window.print()} className="gap-1.5">
                    <Printer className="w-3.5 h-3.5" /> Print Bill
                  </Button>
                  <button onClick={() => setSelectedBill(null)} className="p-1 text-zinc-400 hover:text-zinc-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Printable Body Content */}
              <div className="space-y-4 print:p-4 print:text-black">
                <PrintHeader title="TAX INVOICE / SALES RECEIPT" />

                <div className="grid grid-cols-2 gap-4 text-xs border-y border-zinc-200 py-3">
                  <div>
                    <p className="text-zinc-500 font-bold uppercase">Billed To:</p>
                    <p className="font-bold text-sm text-zinc-900">{selectedBill.customerName}</p>
                    {selectedBill.customerMobile && <p className="font-mono text-zinc-600">Mob: {selectedBill.customerMobile}</p>}
                    {selectedBill.customerId?.address && <p className="text-zinc-600">{selectedBill.customerId.address}</p>}
                  </div>
                  <div className="text-right">
                    <p className="text-zinc-500 font-bold uppercase">Invoice No:</p>
                    <p className="font-mono font-bold text-sm text-blue-600">{selectedBill.invoiceNumber}</p>
                    <p className="text-zinc-600">Date: {new Date(selectedBill.date).toLocaleDateString('en-GB')}</p>
                    <p className="font-semibold text-zinc-800">Mode: {selectedBill.paymentMode}</p>
                  </div>
                </div>

                {/* Items Table */}
                <table className="w-full text-left text-xs border border-zinc-200">
                  <thead className="bg-zinc-100">
                    <tr>
                      <th className="p-2 border-b">#</th>
                      <th className="p-2 border-b">Item</th>
                      <th className="p-2 border-b text-center">Qty</th>
                      <th className="p-2 border-b text-right">Rate</th>
                      <th className="p-2 border-b text-right">Amount (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedBill.items.map((item, idx) => (
                      <tr key={idx} className="border-b border-zinc-100">
                        <td className="p-2 text-zinc-400">{idx + 1}</td>
                        <td className="p-2 font-semibold text-zinc-800">{item.itemName}</td>
                        <td className="p-2 text-center font-mono">{item.quantity} {item.unit}</td>
                        <td className="p-2 text-right font-mono">₹{item.rate}</td>
                        <td className="p-2 text-right font-mono font-bold">₹{item.amount.toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-zinc-50 font-bold">
                      <td colSpan={4} className="p-2 text-right">Total Net Amount:</td>
                      <td className="p-2 text-right font-mono text-sm text-blue-600">
                        ₹{selectedBill.totalAmount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  </tfoot>
                </table>

                {selectedBill.notes && (
                  <p className="text-[11px] text-zinc-500 italic">Notes: {selectedBill.notes}</p>
                )}

                <div className="pt-8 flex justify-between text-xs text-zinc-500 border-t border-zinc-200 mt-6">
                  <div>Customer Signature</div>
                  <div>For Anupriya Sabar Dairy</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Navigation>
  );
}
