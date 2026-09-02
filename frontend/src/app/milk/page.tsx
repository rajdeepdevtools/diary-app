'use client';
// cspell:ignore indiv Indiv

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Navigation } from '../../components/Navigation';
import { getCustomers } from '../../services/customer.service';
import { bulkMilkEntry, createMilkEntry, getMilkEntries } from '../../services/milk.service';
import { getDashboardTrends } from '../../services/dashboard.service';
import { Save, PlusCircle, History, Sparkles, Printer, Calendar, Plus, Trash2 } from 'lucide-react';
import useSWR from 'swr';
import { PrintHeader } from '../../components/PrintHeader';
import { Card, Button, Input, Badge, TableContainer, TableHeader, TableBody, TableRow, TableHeaderCell, TableCell } from '../../components/ui';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface BulkRow {
  rowId: string;
  customerId: string;
  customerName: string;
  customerCode: string;
  milkType: 'Cow' | 'Buffalo';
  quantity: string;
  rate: string;
  isExtra?: boolean;
}

function MilkCollectionContent() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<'bulk' | 'individual' | 'history'>('bulk');
  const [customers, setCustomers] = useState<any[]>([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [shift, setShift] = useState<'Morning' | 'Evening'>('Morning');
  const [bulkRows, setBulkRows] = useState<BulkRow[]>([]);
  
  // Individual entry state
  const [indivData, setIndivData] = useState({
    customerId: '',
    quantity: '',
    milkType: 'Cow',
    rate: ''
  });

  // History state
  const [historyList, setHistoryList] = useState<any[]>([]);

  // Fetch trends for the last 7 days
  const { data: trendsData, mutate: refreshTrends } = useSWR('milkTrends', () => getDashboardTrends().then(res => res?.data), { refreshInterval: 60000 });

  // Load active customers
  useEffect(() => {
    getCustomers({ status: 'Active' })
      .then((res) => {
        setCustomers(res.data);
        const rows: BulkRow[] = [];
        res.data.forEach((c: any) => {
          if (c.milkType === 'Both') {
            // 2 entries automatically: 1 Cow & 1 Buffalo
            rows.push({
              rowId: `${c._id}-cow`,
              customerId: c._id,
              customerName: c.name,
              customerCode: c.customerId,
              milkType: 'Cow',
              quantity: '',
              rate: c.cowRate ? c.cowRate.toString() : ''
            });
            rows.push({
              rowId: `${c._id}-buffalo`,
              customerId: c._id,
              customerName: c.name,
              customerCode: c.customerId,
              milkType: 'Buffalo',
              quantity: '',
              rate: c.buffaloRate ? c.buffaloRate.toString() : ''
            });
          } else if (c.milkType === 'Buffalo') {
            rows.push({
              rowId: `${c._id}-buffalo`,
              customerId: c._id,
              customerName: c.name,
              customerCode: c.customerId,
              milkType: 'Buffalo',
              quantity: '',
              rate: c.buffaloRate ? c.buffaloRate.toString() : ''
            });
          } else {
            rows.push({
              rowId: `${c._id}-cow`,
              customerId: c._id,
              customerName: c.name,
              customerCode: c.customerId,
              milkType: 'Cow',
              quantity: '',
              rate: c.cowRate ? c.cowRate.toString() : ''
            });
          }
        });
        setBulkRows(rows);
      })
      .catch((err) => console.error(err));
  }, []);

  // Handle URL query params (e.g. ?customerId=...&tab=individual)
  useEffect(() => {
    const urlCustId = searchParams.get('customerId');
    const urlTab = searchParams.get('tab');
    if (urlTab === 'individual' || urlCustId) {
      setActiveTab('individual');
    }
    if (urlCustId && customers.length > 0) {
      handleCustomerSelect(urlCustId);
    }
  }, [searchParams, customers]);

  // Load history list when tab changes
  useEffect(() => {
    if (activeTab === 'history') {
      getMilkEntries()
        .then((res) => setHistoryList(res.data))
        .catch((err) => console.error(err));
    }
  }, [activeTab]);

  const handleRowChange = (rowId: string, field: 'milkType' | 'quantity' | 'rate', value: any) => {
    setBulkRows((prev) =>
      prev.map((r) => {
        if (r.rowId !== rowId) return r;
        const updated = { ...r, [field]: value };
        if (field === 'milkType') {
          const c = customers.find((cust) => cust._id === r.customerId);
          if (c) {
            updated.rate = value === 'Buffalo' ? (c.buffaloRate?.toString() || '') : (c.cowRate?.toString() || '');
          }
        }
        return updated;
      })
    );
  };

  const handleAddExtraEntry = (customerId: string) => {
    const customer = customers.find((c) => c._id === customerId);
    if (!customer) return;
    const newRow: BulkRow = {
      rowId: `${customerId}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      customerId: customer._id,
      customerName: customer.name,
      customerCode: customer.customerId,
      milkType: customer.milkType === 'Buffalo' ? 'Buffalo' : 'Cow',
      quantity: '',
      rate: customer.milkType === 'Buffalo' ? (customer.buffaloRate?.toString() || '') : (customer.cowRate?.toString() || ''),
      isExtra: true
    };
    const lastIndex = bulkRows.map((r) => r.customerId).lastIndexOf(customerId);
    if (lastIndex !== -1) {
      const updated = [...bulkRows];
      updated.splice(lastIndex + 1, 0, newRow);
      setBulkRows(updated);
    } else {
      setBulkRows([...bulkRows, newRow]);
    }
  };

  const handleRemoveRow = (rowId: string) => {
    setBulkRows((prev) => prev.filter((r) => r.rowId !== rowId));
  };

  const handleSaveAll = async () => {
    try {
      const payload = bulkRows
        .filter((r) => Number(r.quantity) > 0)
        .map((r) => ({
          customerId: r.customerId,
          quantity: Number(r.quantity),
          milkType: r.milkType,
          rate: Number(r.rate)
        }));

      if (payload.length === 0) {
        alert('Please enter quantity for at least one customer.');
        return;
      }

      await bulkMilkEntry({ entries: payload, date, shift });
      alert(`🎉 Successfully recorded ${payload.length} milk entries!`);
      refreshTrends();
      // Clear quantities
      setBulkRows((prev) => prev.map((r) => ({ ...r, quantity: '' })));
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error saving milk entries');
    }
  };

  const handleIndividualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!indivData.customerId || !indivData.quantity) return;
    try {
      await createMilkEntry({
        customerId: indivData.customerId,
        quantity: Number(indivData.quantity),
        milkType: indivData.milkType,
        rate: Number(indivData.rate),
        date,
        shift
      });
      alert('🎉 Milk Entry Recorded Successfully!');
      refreshTrends();
      setIndivData({
        customerId: '',
        quantity: '',
        milkType: 'Cow',
        rate: ''
      });
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error recording milk entry');
    }
  };

  const handleCustomerSelect = (id: string) => {
    const customer = customers.find(c => c._id === id);
    if (customer) {
      setIndivData({
        ...indivData,
        customerId: id,
        milkType: customer.milkType === 'Both' ? 'Cow' : customer.milkType,
        rate: customer.milkType === 'Buffalo' ? customer.buffaloRate.toString() : customer.cowRate.toString()
      });
    }
  };

  return (
    <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-heading">Milk Collection Workspace</h1>
            <p className="text-zinc-500 text-sm">Record milk intakes, run shift collections, and analyze daily logs</p>
          </div>

          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => window.print()} className="gap-2">
              <Printer className="h-4 w-4" /> Print Statement
            </Button>
            <div className="flex bg-zinc-100 dark:bg-zinc-800 p-1 rounded-lg border border-zinc-200/50 dark:border-zinc-700/50 text-sm">
              <input 
                type="date" 
                value={date} 
                onChange={(e) => setDate(e.target.value)}
                className="bg-transparent border-none text-zinc-950 dark:text-zinc-50 outline-none px-2 font-medium"
              />
              <select 
                value={shift} 
                onChange={(e) => setShift(e.target.value as any)}
                className="bg-transparent border-none text-zinc-950 dark:text-zinc-50 outline-none px-2 font-bold cursor-pointer"
              >
                <option value="Morning">☀️ Morning</option>
                <option value="Evening">🌙 Evening</option>
              </select>
            </div>
          </div>
        </div>

        <PrintHeader />

        {/* 7-Day Collection Trend Chart (Print Hidden) */}
        {trendsData && trendsData.length > 0 && (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm print:hidden">
            <h3 className="text-xs font-bold text-zinc-550 dark:text-zinc-400 uppercase tracking-wider mb-4">7-Day Milk Collection Trend</h3>
            <div className="h-[180px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="milkFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#71717a' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#71717a' }} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Area type="monotone" dataKey={(d) => d.cowMilk + d.buffaloMilk} name="Total Milk" stroke="#3b82f6" strokeWidth={2.5} fill="url(#milkFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Workspace Tab bar */}
        <div className="flex border-b border-zinc-200 dark:border-zinc-800 print:hidden">
          <button 
            onClick={() => setActiveTab('bulk')}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-all ${activeTab === 'bulk' ? 'border-blue-600 text-blue-600' : 'border-transparent text-zinc-500 hover:text-zinc-800'}`}
          >
            <Sparkles className="h-4 w-4" /> Bulk Entry Sheet
          </button>
          <button 
            onClick={() => setActiveTab('individual')}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-all ${activeTab === 'individual' ? 'border-blue-600 text-blue-600' : 'border-transparent text-zinc-500 hover:text-zinc-800'}`}
          >
            <PlusCircle className="h-4 w-4" /> Single Entry
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition-all ${activeTab === 'history' ? 'border-blue-600 text-blue-600' : 'border-transparent text-zinc-500 hover:text-zinc-800'}`}
          >
            <History className="h-4 w-4" /> Milk Logs History
          </button>
        </div>

        {/* Tab content 1: Bulk Entry */}
        {activeTab === 'bulk' && (
          <div className="space-y-4">
            {/* Desktop Spreadsheet */}
            <div className="hidden md:block bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm">
              <TableContainer>
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>Customer ID</TableHeaderCell>
                    <TableHeaderCell>Name</TableHeaderCell>
                    <TableHeaderCell>Milk Type</TableHeaderCell>
                    <TableHeaderCell>Qty (Litres)</TableHeaderCell>
                    <TableHeaderCell>Rate (₹)</TableHeaderCell>
                    <TableHeaderCell className="text-right">Total (₹)</TableHeaderCell>
                    <TableHeaderCell className="text-right print:hidden">Add Entry</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bulkRows.map((r) => {
                    const amount = Math.floor(Number(r.quantity || 0) * Number(r.rate || 0));

                    return (
                      <TableRow key={r.rowId}>
                        <TableCell className="font-mono text-xs font-semibold">{r.customerCode}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-zinc-900 dark:text-zinc-150">{r.customerName}</span>
                            {r.isExtra && (
                              <Badge variant="warning" className="text-[10px] py-0 px-1.5 font-normal">
                                +2nd Entry
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <select
                            value={r.milkType}
                            onChange={(e) => handleRowChange(r.rowId, 'milkType', e.target.value)}
                            className="border border-zinc-200 dark:border-zinc-800 rounded-lg p-1 text-sm bg-white dark:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                          >
                            <option value="Cow">Cow</option>
                            <option value="Buffalo">Buffalo</option>
                          </select>
                        </TableCell>
                        <TableCell>
                          <input 
                            type="number" 
                            placeholder="0.0" 
                            value={r.quantity}
                            onChange={(e) => handleRowChange(r.rowId, 'quantity', e.target.value)}
                            className="w-24 border border-zinc-200 dark:border-zinc-800 rounded-lg px-2 py-1 text-sm text-center bg-white dark:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono font-medium"
                          />
                        </TableCell>
                        <TableCell>
                          <input 
                            type="number" 
                            value={r.rate}
                            onChange={(e) => handleRowChange(r.rowId, 'rate', e.target.value)}
                            className="w-20 border border-zinc-200 dark:border-zinc-800 rounded-lg px-2 py-1 text-sm text-center bg-white dark:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono font-medium"
                          />
                        </TableCell>
                        <TableCell className="text-right font-bold text-zinc-900 dark:text-zinc-100 font-mono">
                          ₹{amount.toLocaleString('en-IN')}
                        </TableCell>
                        <TableCell className="text-right space-x-1 print:hidden">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleAddExtraEntry(r.customerId)}
                            title="Add another milk entry for this customer"
                            className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:hover:bg-zinc-800 text-xs gap-1 px-2 py-1"
                          >
                            <Plus className="h-3.5 w-3.5" /> Entry
                          </Button>
                          {r.isExtra && (
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              onClick={() => handleRemoveRow(r.rowId)}
                              title="Remove extra row"
                              className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-zinc-800 p-1"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </TableContainer>
              <div className="p-4 bg-zinc-50 dark:bg-zinc-800/40 border-t border-zinc-200 dark:border-zinc-800 flex justify-end print:hidden">
                <Button onClick={handleSaveAll} className="gap-2">
                  <Save className="h-4 w-4" /> Save All Entries
                </Button>
              </div>
            </div>

            {/* Mobile Sheet Layout */}
            <div className="md:hidden space-y-3.5 print:hidden">
              {bulkRows.map((r) => {
                const amount = Math.floor(Number(r.quantity || 0) * Number(r.rate || 0));

                return (
                  <Card key={r.rowId} className="p-4 space-y-3.5 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all select-none">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-zinc-905 dark:text-white leading-none">{r.customerName}</h4>
                          {r.isExtra && (
                            <Badge variant="warning" className="text-[9px] py-0 px-1 font-normal">
                              +2nd Entry
                            </Badge>
                          )}
                        </div>
                        <p className="text-[10px] text-zinc-400 font-mono mt-1">{r.customerCode}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200 font-mono">
                          ₹{amount.toLocaleString('en-IN')}
                        </span>
                        {r.isExtra && (
                          <button
                            type="button"
                            onClick={() => handleRemoveRow(r.rowId)}
                            className="text-red-500 hover:text-red-700 p-1 rounded"
                            title="Remove"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 items-end">
                      <div>
                        <label className="block text-[9px] font-bold text-zinc-450 dark:text-zinc-500 uppercase tracking-wider mb-1">Type</label>
                        <select
                          value={r.milkType}
                          onChange={(e) => handleRowChange(r.rowId, 'milkType', e.target.value)}
                          className="w-full border border-zinc-250 dark:border-zinc-800 rounded-lg p-1.5 text-xs bg-white dark:bg-zinc-950 text-zinc-800 dark:text-zinc-250 focus:outline-none"
                        >
                          <option value="Cow">Cow</option>
                          <option value="Buffalo">Buffalo</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-zinc-450 dark:text-zinc-500 uppercase tracking-wider mb-1">Qty (L)</label>
                        <input 
                          type="number" 
                          placeholder="0.0" 
                          value={r.quantity}
                          onChange={(e) => handleRowChange(r.rowId, 'quantity', e.target.value)}
                          className="w-full border border-zinc-200 dark:border-zinc-800 rounded-lg px-2 py-1.5 text-xs text-center bg-white dark:bg-zinc-950 focus:outline-none text-zinc-800 dark:text-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-zinc-450 dark:text-zinc-500 uppercase tracking-wider mb-1">Rate (₹)</label>
                        <input 
                          type="number" 
                          value={r.rate}
                          onChange={(e) => handleRowChange(r.rowId, 'rate', e.target.value)}
                          className="w-full border border-zinc-200 dark:border-zinc-800 rounded-lg px-2 py-1.5 text-xs text-center bg-white dark:bg-zinc-950 focus:outline-none text-zinc-800 dark:text-white font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={() => handleAddExtraEntry(r.customerId)}
                        className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                      >
                        <Plus className="h-3 w-3" /> Add 2nd Entry
                      </button>
                    </div>
                  </Card>
                );
              })}
              <div className="pt-2">
                <Button onClick={handleSaveAll} className="w-full py-3 gap-2">
                  <Save className="h-4 w-4" /> Save All Entries
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Tab content 2: Individual Entry */}
        {activeTab === 'individual' && (
          <div className="max-w-xl mx-auto">
            <Card className="p-6">
              <h2 className="text-lg font-bold font-heading mb-4">Record Single Milk Intake</h2>
              <form onSubmit={handleIndividualSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-550 dark:text-zinc-400 uppercase tracking-wider mb-1.5 text-left">Select Customer</label>
                  <select 
                    required 
                    value={indivData.customerId}
                    onChange={(e) => handleCustomerSelect(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 p-2.5 text-sm bg-white dark:bg-zinc-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all outline-none text-zinc-900 dark:text-white"
                  >
                    <option value="">-- Choose Customer --</option>
                    {customers.map((c) => (
                      <option key={c._id} value={c._id}>{c.name} ({c.customerId})</option>
                    ))}
                  </select>
                </div>

                <Input 
                  label="Quantity (Litres)"
                  type="number"
                  required
                  placeholder="e.g. 5.5"
                  value={indivData.quantity}
                  onChange={(e) => setIndivData({...indivData, quantity: e.target.value})}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-555 dark:text-zinc-400 uppercase tracking-wider mb-1.5 text-left">Milk Type</label>
                    <select 
                      value={indivData.milkType}
                      onChange={(e) => setIndivData({...indivData, milkType: e.target.value})}
                      className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 p-2.5 text-sm bg-white dark:bg-zinc-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all outline-none text-zinc-900 dark:text-white"
                    >
                      <option value="Cow">Cow</option>
                      <option value="Buffalo">Buffalo</option>
                    </select>
                  </div>

                  <Input 
                    label="Rate per Litre (₹)"
                    type="number"
                    required
                    placeholder="e.g. 52.0"
                    value={indivData.rate}
                    onChange={(e) => setIndivData({...indivData, rate: e.target.value})}
                  />
                </div>

                <div className="pt-2">
                  <Button type="submit" className="w-full py-2.5">
                    Record Entry
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}

        {/* Tab content 3: History */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            {/* Desktop Table */}
            <div className="hidden md:block bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm">
              <TableContainer>
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>Date</TableHeaderCell>
                    <TableHeaderCell>Shift</TableHeaderCell>
                    <TableHeaderCell>Customer</TableHeaderCell>
                    <TableHeaderCell>Milk Type</TableHeaderCell>
                    <TableHeaderCell>Quantity (L)</TableHeaderCell>
                    <TableHeaderCell>Rate</TableHeaderCell>
                    <TableHeaderCell className="text-right">Total Amount</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {historyList.map((h) => (
                    <TableRow key={h._id}>
                      <TableCell className="text-xs">{new Date(h.date).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge variant={h.shift === 'Morning' ? 'warning' : 'info'}>{h.shift}</Badge>
                      </TableCell>
                      <TableCell className="font-semibold text-zinc-850 dark:text-zinc-150">{h.customerId?.name || 'Deleted Customer'}</TableCell>
                      <TableCell>{h.milkType}</TableCell>
                      <TableCell className="font-mono">{h.quantity} L</TableCell>
                      <TableCell className="font-mono">₹{h.rate}/L</TableCell>
                      <TableCell className="text-right font-bold text-zinc-900 dark:text-white font-mono">
                        ₹{Math.floor(h.amount).toLocaleString('en-IN')}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </TableContainer>
            </div>

            {/* Mobile List Layout */}
            <div className="grid grid-cols-1 gap-3 md:hidden print:hidden">
              {historyList.map((h) => (
                <Card key={h._id} className="p-4 space-y-2.5 select-none hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-bold text-zinc-900 dark:text-white leading-tight font-heading">{h.customerId?.name || 'Deleted Customer'}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] font-semibold text-zinc-400">{new Date(h.date).toLocaleDateString()}</span>
                        <Badge variant={h.shift === 'Morning' ? 'warning' : 'info'}>{h.shift}</Badge>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-zinc-850 dark:text-zinc-150 font-mono">
                      ₹{Math.floor(h.amount).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-[11px] text-zinc-550 dark:text-zinc-400 pt-2 border-t border-zinc-100 dark:border-zinc-800/60">
                    <span>Type: <strong className="text-zinc-750 dark:text-zinc-200">{h.milkType}</strong></span>
                    <span>Qty: <strong className="text-zinc-750 dark:text-zinc-200 font-mono">{h.quantity} L</strong></span>
                    <span>Rate: <strong className="text-zinc-750 dark:text-zinc-200 font-mono">₹{h.rate}/L</strong></span>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
    </div>
  );
}

export default function MilkCollectionPage() {
  return (
    <Navigation>
      <Suspense fallback={<div className="p-8 text-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div></div>}>
        <MilkCollectionContent />
      </Suspense>
    </Navigation>
  );
}
