'use client';
// cspell:ignore ANUPRIYA SABAR PANSHUAHAR Anurudh Khanjahanpur Manpur Anupriya

import React, { useState, useEffect } from 'react';
import { Navigation } from '../../components/Navigation';
import { getCustomers } from '../../services/customer.service';
import { createInvoice, getInvoices, getInvoiceById } from '../../services/invoice.service';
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

        <PrintHeader />

        {/* Invoice List Table */}
        <div className="print:hidden">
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

                <div className="grid grid-cols-2 gap-3">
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
      </div>
    </Navigation>
  );
}
