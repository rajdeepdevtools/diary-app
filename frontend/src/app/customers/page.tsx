'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Navigation } from '../../components/Navigation';
import { getCustomers, createCustomer, updateCustomer, deleteCustomer } from '../../services/customer.service';
import { Search, UserPlus, Phone, MapPin, MessageCircle, X, Edit, Eye, Trash2, Printer } from 'lucide-react';
import { generateWhatsAppLink } from '../../utils/whatsapp';
import { PrintHeader } from '../../components/PrintHeader';
import { Card, Button, Input, Badge, TableContainer, TableHeader, TableBody, TableRow, TableHeaderCell, TableCell } from '../../components/ui';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function CustomersPage() {
  const [allCustomers, setAllCustomers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showProfileDrawer, setShowProfileDrawer] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    address: '',
    milkType: 'Cow',
    cowRate: '',
    buffaloRate: '',
    openingBalance: ''
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Load all customers ONCE — filtering is done client-side for instant response
  const loadCustomers = async () => {
    try {
      const res = await getCustomers();
      setAllCustomers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  // Client-side instant filtering
  const q = search.trim().toLowerCase();
  const customers = q
    ? allCustomers.filter(
        (c) =>
          c.name?.toLowerCase().includes(q) ||
          c.customerId?.toLowerCase().includes(q) ||
          c.mobile?.includes(q)
      )
    : allCustomers;

  // Top 6 suggestions for the dropdown panel
  const suggestions = q ? allCustomers.filter(
    (c) =>
      c.name?.toLowerCase().includes(q) ||
      c.customerId?.toLowerCase().includes(q) ||
      c.mobile?.includes(q)
  ).slice(0, 6) : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createCustomer({
        ...formData,
        cowRate: Number(formData.cowRate) || 0,
        buffaloRate: Number(formData.buffaloRate) || 0,
        openingBalance: Number(formData.openingBalance) || 0
      });
      setShowAddModal(false);
      resetForm();
      loadCustomers();
    } catch (err) {
      alert('Error creating customer profile');
    }
  };

  const handleSearchSelect = (customer: any) => {
    setSearch('');
    setShowSuggestions(false);
    setSelectedCustomer(customer);
    setShowProfileDrawer(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;
    try {
      await updateCustomer(selectedCustomer._id, {
        ...formData,
        cowRate: Number(formData.cowRate) || 0,
        buffaloRate: Number(formData.buffaloRate) || 0,
        openingBalance: Number(formData.openingBalance) || 0
      });
      setShowEditModal(false);
      resetForm();
      loadCustomers();
    } catch (err) {
      alert('Error updating customer profile');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this customer?')) return;
    try {
      await deleteCustomer(id);
      loadCustomers();
      if (showProfileDrawer) setShowProfileDrawer(false);
    } catch (err) {
      alert('Error deleting customer');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      mobile: '',
      address: '',
      milkType: 'Cow',
      cowRate: '',
      buffaloRate: '',
      openingBalance: ''
    });
    setSelectedCustomer(null);
  };

  const openEdit = (customer: any) => {
    setSelectedCustomer(customer);
    setFormData({
      name: customer.name,
      mobile: customer.mobile,
      address: customer.address,
      milkType: customer.milkType,
      cowRate: customer.cowRate.toString(),
      buffaloRate: customer.buffaloRate.toString(),
      openingBalance: (customer.openingBalance || 0).toString()
    });
    setShowEditModal(true);
  };

  const openProfile = (customer: any) => {
    setSelectedCustomer(customer);
    setShowProfileDrawer(true);
  };

  return (
    <Navigation>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-heading">Customers Register</h1>
            <p className="text-zinc-500 text-sm">Manage client details, default rates, outstanding balances and statements</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => window.print()} className="gap-2 text-xs sm:text-sm">
              <Printer className="h-4 w-4" /> Print
            </Button>
            <Button onClick={() => setShowAddModal(true)} className="gap-2 text-xs sm:text-sm">
              <UserPlus className="h-4 w-4" /> Add Customer
            </Button>
          </div>
        </div>

        <PrintHeader />

        {/* Analytics Chart (Hidden in Print) */}
        {customers.length > 0 && (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm print:hidden">
            <h3 className="text-sm font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-4">Outstanding Balances Overview</h3>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={customers.filter(c => c.outstandingBalance > 0).slice(0, 15)} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#71717a' }} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `₹${val}`} tick={{ fontSize: 11, fill: '#71717a' }} />
                  <Tooltip cursor={{ fill: '#f4f4f5' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} formatter={(value: number) => `₹${value.toLocaleString()}`} />
                  <Bar dataKey="outstandingBalance" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
              {/* Search Bar — visible on mobile AND desktop, hidden in print */}
        <div ref={searchRef} className="relative print:hidden">
          {/* Input row with clear button */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by customer ID, name or mobile number..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setShowSuggestions(true); }}
              onFocus={() => setShowSuggestions(true)}
              className="block w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all outline-none text-sm pl-10 pr-10 py-2.5"
            />
            {search && (
              <button
                onClick={() => { setSearch(''); setShowSuggestions(false); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Live Dropdown Suggestions */}
          {showSuggestions && (
            <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl shadow-2xl overflow-hidden">
              {suggestions.length === 0 && q ? (
                <div className="px-4 py-6 text-center text-sm text-zinc-400">
                  No customers found for &quot;{search}&quot;
                </div>
              ) : suggestions.length === 0 && !q ? (
                // Show first 6 customers when search is empty and box is focused
                allCustomers.slice(0, 6).map((c) => (
                  <button
                    key={c._id}
                    type="button"
                    onPointerDown={(e) => { e.preventDefault(); handleSearchSelect(c); }}
                    onTouchStart={(e) => { e.preventDefault(); handleSearchSelect(c); }}
                    onClick={(e) => { e.preventDefault(); handleSearchSelect(c); }}
                    className="w-full flex items-center justify-between px-4 py-3 hover:bg-blue-50 dark:hover:bg-zinc-800 transition-colors border-b border-zinc-100 dark:border-zinc-800 last:border-0 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white text-sm font-bold flex items-center justify-center flex-shrink-0">
                        {c.name?.charAt(0)?.toUpperCase()}
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-semibold text-zinc-900 dark:text-white">{c.name}</p>
                        <p className="text-[11px] text-zinc-400 font-mono">{c.customerId} · {c.mobile}</p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0 ml-3">
                      <p className={`text-sm font-bold ${c.outstandingBalance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                        ₹{c.outstandingBalance?.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[10px] text-zinc-400">outstanding</p>
                    </div>
                  </button>
                ))
              ) : (
                suggestions.map((c) => (
                  <button
                    key={c._id}
                    type="button"
                    onPointerDown={(e) => { e.preventDefault(); handleSearchSelect(c); }}
                    onTouchStart={(e) => { e.preventDefault(); handleSearchSelect(c); }}
                    onClick={(e) => { e.preventDefault(); handleSearchSelect(c); }}
                    className="w-full flex items-center justify-between px-4 py-3 hover:bg-blue-50 dark:hover:bg-zinc-800 transition-colors border-b border-zinc-100 dark:border-zinc-800 last:border-0 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 text-white text-sm font-bold flex items-center justify-center flex-shrink-0">
                        {c.name?.charAt(0)?.toUpperCase()}
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-semibold text-zinc-900 dark:text-white">{c.name}</p>
                        <p className="text-[11px] text-zinc-400 font-mono">{c.customerId} · {c.mobile}</p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0 ml-3">
                      <p className={`text-sm font-bold ${c.outstandingBalance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                        ₹{c.outstandingBalance?.toLocaleString('en-IN')}
                      </p>
                      <p className="text-[10px] text-zinc-400">outstanding</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Desktop Customer Table */}
        <div className="hidden md:block print:block">
          <TableContainer>
            <TableHeader>
              <TableRow>
                <TableHeaderCell>ID</TableHeaderCell>
                <TableHeaderCell>Name</TableHeaderCell>
                <TableHeaderCell>Mobile</TableHeaderCell>
                <TableHeaderCell>Milk Type</TableHeaderCell>
                <TableHeaderCell>Rates (Cow/Buff)</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell>Outstanding</TableHeaderCell>
                <TableHeaderCell className="text-right print:hidden">Actions</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.map((c) => (
                <TableRow key={c._id}>
                  <TableCell className="font-mono text-xs font-semibold">{c.customerId}</TableCell>
                  <TableCell className="font-semibold text-zinc-900 dark:text-zinc-150">{c.name}</TableCell>
                  <TableCell>{c.mobile}</TableCell>
                  <TableCell>
                    <Badge variant={c.milkType === 'Both' ? 'info' : 'neutral'}>{c.milkType}</Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    ₹{c.cowRate} / ₹{c.buffaloRate}
                  </TableCell>
                  <TableCell>
                    <Badge variant={c.status === 'Active' ? 'success' : 'neutral'}>{c.status}</Badge>
                  </TableCell>
                  <TableCell className={`font-bold ${c.outstandingBalance > 0 ? 'text-red-650' : 'text-zinc-500'}`}>
                    ₹{c.outstandingBalance.toLocaleString('en-IN')}
                  </TableCell>
                  <TableCell className="text-right space-x-1 print:hidden">
                    <Button variant="ghost" size="sm" onClick={() => openProfile(c)} title="View CRM Profile">
                      <Eye className="h-4 w-4 text-zinc-400 hover:text-zinc-700" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => openEdit(c)} title="Edit Customer">
                      <Edit className="h-4 w-4 text-blue-500 hover:text-blue-700" />
                    </Button>
                    <a 
                      href={generateWhatsAppLink(c.mobile, c.name, c.outstandingBalance)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center p-1.5 hover:bg-green-50 text-green-600 rounded-md transition"
                      title="Send WhatsApp Reminder"
                    >
                      <MessageCircle className="h-4.5 w-4.5" />
                    </a>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(c._id)} title="Delete Customer">
                      <Trash2 className="h-4 w-4 text-red-500 hover:text-red-700" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </TableContainer>
        </div>

        {/* Mobile Layout cards */}
        <div className="grid grid-cols-1 gap-4 md:hidden print:hidden">
          {customers.map((c) => (
            <Card key={c._id} className="space-y-4 p-5 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all select-none">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white leading-tight font-heading">{c.name}</h3>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="font-mono text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-500/5 dark:bg-blue-500/15 px-2 py-0.5 rounded border border-blue-500/10">
                      {c.customerId}
                    </span>
                    <span className="text-xs text-zinc-500">{c.mobile}</span>
                  </div>
                </div>
                <Badge variant={c.status === 'Active' ? 'success' : 'neutral'}>{c.status}</Badge>
              </div>

              <div className="grid grid-cols-2 gap-4 py-1.5 border-t border-b border-zinc-100 dark:border-zinc-800/60 my-2">
                <div>
                  <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Milk Type</p>
                  <p className="text-xs font-semibold text-zinc-750 dark:text-zinc-350 mt-1">{c.milkType}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Rates (Cow / Buf)</p>
                  <p className="text-xs font-semibold text-zinc-750 dark:text-zinc-350 mt-1">₹{c.cowRate} / ₹{c.buffaloRate}</p>
                </div>
              </div>

              <div className="flex justify-between items-center text-xs">
                <div>
                  <p className="text-zinc-400 uppercase tracking-wider text-[10px] font-bold">Outstanding</p>
                  <p className={`text-base font-bold mt-0.5 ${c.outstandingBalance > 0 ? 'text-red-650' : 'text-zinc-500'}`}>
                    ₹{c.outstandingBalance.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" onClick={() => openProfile(c)} className="font-semibold text-xs py-2 px-3">
                    View
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => openEdit(c)} className="font-semibold text-xs py-2 px-3">
                    Edit
                  </Button>
                  <a 
                    href={generateWhatsAppLink(c.mobile, c.name, c.outstandingBalance)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center p-2 bg-green-500/10 dark:bg-green-500/20 text-green-600 dark:text-green-400 rounded-lg hover:bg-green-500/20 active:scale-95 transition-all"
                    title="Send WhatsApp Reminder"
                  >
                    <MessageCircle className="h-4.5 w-4.5" />
                  </a>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Add Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/60 backdrop-blur-sm p-4">
            <Card className="max-w-md w-full p-6 relative">
              <button onClick={() => setShowAddModal(false)} className="absolute top-4 right-4 p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-650">
                <X className="h-5 w-5" />
              </button>
              <h2 className="text-lg font-bold font-heading mb-4">Register New Customer</h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <Input 
                  label="Customer Name"
                  required 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
                <Input 
                  label="Mobile Number"
                  required 
                  value={formData.mobile}
                  onChange={(e) => setFormData({...formData, mobile: e.target.value})}
                />
                <Input 
                  label="Address"
                  required 
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Milk Type</label>
                    <select 
                      value={formData.milkType} 
                      onChange={(e) => setFormData({...formData, milkType: e.target.value})}
                      className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 p-2 text-sm bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-55 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all outline-none"
                    >
                      <option value="Cow">Cow</option>
                      <option value="Buffalo">Buffalo</option>
                      <option value="Both">Both</option>
                    </select>
                  </div>
                  <Input 
                    label="Cow Rate"
                    type="number" 
                    value={formData.cowRate}
                    onChange={(e) => setFormData({...formData, cowRate: e.target.value})}
                  />
                  <Input 
                    label="Buffalo Rate"
                    type="number" 
                    value={formData.buffaloRate}
                    onChange={(e) => setFormData({...formData, buffaloRate: e.target.value})}
                  />
                </div>

                <Input 
                  label="Opening Balance / Past Dues (₹)"
                  type="number" 
                  placeholder="e.g. 1500 (Leave 0 if fresh account)"
                  value={formData.openingBalance}
                  onChange={(e) => setFormData({...formData, openingBalance: e.target.value})}
                />

                <div className="pt-2">
                  <Button type="submit" className="w-full py-2.5">
                    Save Customer Profile
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}

        {/* Edit Modal */}
        {showEditModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/60 backdrop-blur-sm p-4">
            <Card className="max-w-md w-full p-6 relative">
              <button onClick={() => setShowEditModal(false)} className="absolute top-4 right-4 p-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-655">
                <X className="h-5 w-5" />
              </button>
              <h2 className="text-lg font-bold font-heading mb-4">Edit Customer Profile</h2>

              <form onSubmit={handleEditSubmit} className="space-y-4">
                <Input 
                  label="Customer Name"
                  required 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
                <Input 
                  label="Mobile Number"
                  required 
                  value={formData.mobile}
                  onChange={(e) => setFormData({...formData, mobile: e.target.value})}
                />
                <Input 
                  label="Address"
                  required 
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Milk Type</label>
                    <select 
                      value={formData.milkType} 
                      onChange={(e) => setFormData({...formData, milkType: e.target.value})}
                      className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 p-2 text-sm bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-55 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all outline-none"
                    >
                      <option value="Cow">Cow</option>
                      <option value="Buffalo">Buffalo</option>
                      <option value="Both">Both</option>
                    </select>
                  </div>
                  <Input 
                    label="Cow Rate"
                    type="number" 
                    value={formData.cowRate}
                    onChange={(e) => setFormData({...formData, cowRate: e.target.value})}
                  />
                  <Input 
                    label="Buffalo Rate"
                    type="number" 
                    value={formData.buffaloRate}
                    onChange={(e) => setFormData({...formData, buffaloRate: e.target.value})}
                  />
                </div>

                <Input 
                  label="Opening Balance (₹)"
                  type="number" 
                  placeholder="0"
                  value={formData.openingBalance}
                  onChange={(e) => setFormData({...formData, openingBalance: e.target.value})}
                />

                <div className="pt-2">
                  <Button type="submit" className="w-full py-2.5">
                    Update Customer
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}

        {/* Customer Detail CRM Slide-over Drawer */}
        {showProfileDrawer && selectedCustomer && (
          <div className="fixed inset-0 z-50 flex justify-end bg-zinc-900/60 backdrop-blur-sm">
            <div className="w-full max-w-md bg-white dark:bg-zinc-900 h-full p-6 shadow-2xl overflow-y-auto flex flex-col justify-between">
              <div className="space-y-6">
                <div className="flex justify-between items-center border-b border-zinc-100 dark:border-zinc-800 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold text-lg flex items-center justify-center">
                      {selectedCustomer.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-zinc-900 dark:text-white leading-tight font-heading">{selectedCustomer.name}</h2>
                      <p className="text-xs font-mono text-zinc-400 mt-0.5">{selectedCustomer.customerId}</p>
                    </div>
                  </div>
                  <button onClick={() => setShowProfileDrawer(false)} className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Card className="p-4 bg-zinc-50/50">
                    <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold">Outstanding</p>
                    <p className="text-xl font-black text-red-600 mt-1">₹{selectedCustomer.outstandingBalance}</p>
                  </Card>
                  <Card className="p-4 bg-zinc-50/50">
                    <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold">Milk preference</p>
                    <p className="text-lg font-bold text-blue-600 mt-1.5">{selectedCustomer.milkType}</p>
                  </Card>
                </div>

                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Customer Profile Details</h3>
                  <div className="space-y-3 bg-zinc-50 dark:bg-zinc-800/40 p-4 rounded-xl text-sm">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Mobile:</span>
                      <span className="font-semibold text-zinc-900 dark:text-white">{selectedCustomer.mobile}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Address:</span>
                      <span className="font-semibold text-zinc-900 dark:text-white">{selectedCustomer.address}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Cow Rate:</span>
                      <span className="font-semibold text-zinc-900 dark:text-white font-mono">₹{selectedCustomer.cowRate}/L</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Buffalo Rate:</span>
                      <span className="font-semibold text-zinc-900 dark:text-white font-mono">₹{selectedCustomer.buffaloRate}/L</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Opening Balance:</span>
                      <span className="font-semibold text-zinc-900 dark:text-white font-mono">₹{selectedCustomer.openingBalance || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Status:</span>
                      <Badge variant={selectedCustomer.status === 'Active' ? 'success' : 'neutral'}>{selectedCustomer.status}</Badge>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Quick CRM actions</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <a 
                      href={generateWhatsAppLink(selectedCustomer.mobile, selectedCustomer.name, selectedCustomer.outstandingBalance)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-2 bg-green-50 hover:bg-green-100 text-green-700 text-sm font-semibold p-3 rounded-xl transition"
                    >
                      <MessageCircle className="h-4.5 w-4.5" /> Send Reminder
                    </a>
                    <Button variant="secondary" onClick={() => window.location.href=`/ledger?customerId=${selectedCustomer._id}`} className="py-3">
                      View Ledger
                    </Button>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800">
                <Button variant="danger" className="w-full py-2.5 gap-2" onClick={() => handleDelete(selectedCustomer._id)}>
                  <Trash2 className="h-4 w-4" /> Delete Customer Account
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Navigation>
  );
}
