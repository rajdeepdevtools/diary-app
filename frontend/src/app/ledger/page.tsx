'use client';
// cspell:ignore Cust

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Navigation } from '../../components/Navigation';
import { getCustomers, getCustomerLedger } from '../../services/customer.service';
import { Printer, FileSpreadsheet, ArrowLeftRight, MessageCircle } from 'lucide-react';
import { generateWhatsAppLink } from '../../utils/whatsapp';
import { PrintHeader } from '../../components/PrintHeader';
import { Card, Button, Input, Badge, TableContainer, TableHeader, TableBody, TableRow, TableHeaderCell, TableCell } from '../../components/ui';

function LedgerContent() {
  const searchParams = useSearchParams();
  const [customers, setCustomers] = useState<any[]>([]);
  const [selectedCust, setSelectedCust] = useState('');
  const [statement, setStatement] = useState<any>(null);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  useEffect(() => {
    getCustomers().then(res => {
      setCustomers(res.data);
      const urlCustId = searchParams.get('customerId');
      if (urlCustId) {
        setSelectedCust(urlCustId);
      }
    });
  }, [searchParams]);

  // Load ledger automatically if selectedCust changes (e.g. from redirect)
  useEffect(() => {
    if (selectedCust) {
      loadLedger();
    } else {
      setStatement(null);
    }
  }, [selectedCust]);

  const loadLedger = async () => {
    if (!selectedCust) return;
    try {
      const data = await getCustomerLedger(selectedCust, { from, to });
      setStatement(data.data);
    } catch (err) {
      alert('Error fetching ledger statement');
    }
  };

  const currentCustomer = customers.find(c => c._id === selectedCust);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center print:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-heading">Account Ledgers</h1>
          <p className="text-zinc-500 text-sm">Generate, audit, and print customer financial ledger statements</p>
        </div>
        {statement && (
          <div className="flex gap-2">
            {currentCustomer && (
              <a
                href={generateWhatsAppLink(
                  currentCustomer.mobile,
                  currentCustomer.name,
                  statement.closingBalance,
                  {
                    openingBalance: statement.openingBalance,
                    transactions: statement.transactions
                  }
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition shadow-xs"
                title="Send Full Statement on WhatsApp"
              >
                <MessageCircle className="h-4 w-4" /> Share on WhatsApp
              </a>
            )}
            <Button variant="secondary" onClick={() => window.print()} className="gap-2">
              <Printer className="h-4 w-4" /> Print Ledger Statement
            </Button>
          </div>
        )}
      </div>

      <PrintHeader />

      {/* Filter panel */}
      <div className="bg-white dark:bg-zinc-900 p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 grid grid-cols-1 md:grid-cols-4 gap-4 shadow-sm print:hidden">
        <div>
          <label className="block text-xs font-bold text-zinc-550 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Select Customer</label>
          <select 
            value={selectedCust} 
            onChange={(e) => setSelectedCust(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 p-2.5 text-sm bg-white dark:bg-zinc-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all outline-none text-zinc-900 dark:text-white"
          >
            <option value="">-- Choose Customer --</option>
            {customers.map((c) => (
              <option key={c._id} value={c._id}>{c.name} ({c.customerId})</option>
            ))}
          </select>
        </div>

        <Input 
          label="From Date"
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
        />

        <Input 
          label="To Date"
          type="date"
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />

        <div className="flex items-end">
          <Button 
            onClick={loadLedger}
            className="w-full py-2.5 font-bold"
          >
            Filter Records
          </Button>
        </div>
      </div>

      {statement ? (
        <div className="space-y-6">
          {/* Customer Profile & Statement Period Banner */}
          <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 sm:p-5 bg-zinc-50 dark:bg-zinc-900/50 flex flex-col sm:flex-row justify-between gap-4 print:border-zinc-300 print:bg-white print:p-4">
            <div>
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">Customer Details</span>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white print:text-black mt-0.5 font-heading">
                {currentCustomer?.name}
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-zinc-600 dark:text-zinc-400 print:text-zinc-700 font-mono">
                <span className="bg-blue-500/10 text-blue-600 dark:text-blue-400 px-1.5 py-0.5 rounded font-bold print:border print:border-zinc-400 print:text-black">
                  {currentCustomer?.customerId}
                </span>
                <span>Mobile: {currentCustomer?.mobile}</span>
                {currentCustomer?.address && <span>• Address: {currentCustomer.address}</span>}
              </div>
            </div>

            <div className="text-left sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0 border-zinc-200 dark:border-zinc-800">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">Statement Period</span>
              <p className="text-xs sm:text-sm font-bold text-zinc-800 dark:text-zinc-200 print:text-black mt-0.5">
                {from ? new Date(from).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'From Start'} 
                &nbsp;➔&nbsp; 
                {to ? new Date(to).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Till Date'}
              </p>
              <p className="text-[11px] text-zinc-400 print:text-zinc-600 mt-1">
                Statement Date: {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
              </p>
            </div>
          </div>

          {/* Statement Branding / Summary Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border border-zinc-200 dark:border-zinc-800 print:border-zinc-300 p-4 sm:p-5 rounded-xl bg-zinc-50 dark:bg-zinc-900/50 print:bg-white text-center sm:text-left">
            <div className="space-y-1">
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">Opening Balance</p>
              <p className="text-xl font-bold font-mono text-zinc-900 dark:text-zinc-50 print:text-black">
                ₹{Math.floor(statement.openingBalance || 0).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">Total Sales (Debit)</p>
              <p className="text-xl font-bold font-mono text-red-650 print:text-black">
                ₹{Math.floor(statement.transactions.filter((t: any) => t.debit > 0).reduce((sum: number, t: any) => sum + t.debit, 0)).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">Closing (Outstanding)</p>
              <p className="text-xl font-black font-mono text-red-700 print:text-black">
                ₹{Math.floor(statement.closingBalance || 0).toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          {/* Ledger Table — Visible on desktop AND printed statement */}
          <div className="hidden md:block print:block">
            <TableContainer className="print:border-zinc-300 print:shadow-none">
              <TableHeader className="print:bg-zinc-100">
                <TableRow>
                  <TableHeaderCell className="print:text-black print:font-bold">Date</TableHeaderCell>
                  <TableHeaderCell className="print:text-black print:font-bold">Type</TableHeaderCell>
                  <TableHeaderCell className="print:text-black print:font-bold">Details</TableHeaderCell>
                  <TableHeaderCell className="text-right print:text-black print:font-bold">Debit (Sales)</TableHeaderCell>
                  <TableHeaderCell className="text-right print:text-black print:font-bold">Credit (Received)</TableHeaderCell>
                  <TableHeaderCell className="text-right print:text-black print:font-bold">Balance</TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {statement.transactions.map((t: any, index: number) => (
                  <TableRow key={index} className="print:border-b print:border-zinc-200">
                    <TableCell className="font-mono text-xs whitespace-nowrap print:text-black">
                      {new Date(t.date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                    </TableCell>
                    <TableCell>
                      <Badge variant={t.type === 'Payment' || t.type === 'Payment Received' ? 'success' : 'info'} className="print:border print:border-zinc-300 print:text-black print:bg-white">
                        {t.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-zinc-600 dark:text-zinc-300 print:text-black font-medium">
                      {t.details}
                    </TableCell>
                    <TableCell className="text-right font-medium text-red-600 dark:text-red-400 print:text-black font-mono whitespace-nowrap">
                      {t.debit > 0 ? `+₹${Math.floor(t.debit).toLocaleString('en-IN')}` : '-'}
                    </TableCell>
                    <TableCell className="text-right font-medium text-emerald-600 dark:text-emerald-400 print:text-black font-mono whitespace-nowrap">
                      {t.credit > 0 ? `-₹${Math.floor(t.credit).toLocaleString('en-IN')}` : '-'}
                    </TableCell>
                    <TableCell className="text-right font-bold text-zinc-900 dark:text-white print:text-black font-mono whitespace-nowrap">
                      ₹{Math.floor(t.balance).toLocaleString('en-IN')}
                    </TableCell>
                  </TableRow>
                ))}

                {/* Table Summary Footer Row */}
                <TableRow className="bg-zinc-100 dark:bg-zinc-800/80 font-bold print:bg-zinc-100 print:border-t-2 print:border-zinc-400">
                  <TableCell colSpan={3} className="text-xs uppercase tracking-wider font-bold text-zinc-900 dark:text-white print:text-black">
                    Total Transactions ({statement.transactions.length} entries)
                  </TableCell>
                  <TableCell className="text-right font-mono text-red-600 print:text-black">
                    ₹{Math.floor(statement.transactions.filter((t: any) => t.debit > 0).reduce((sum: number, t: any) => sum + t.debit, 0)).toLocaleString('en-IN')}
                  </TableCell>
                  <TableCell className="text-right font-mono text-emerald-600 print:text-black">
                    ₹{Math.floor(statement.transactions.filter((t: any) => t.credit > 0).reduce((sum: number, t: any) => sum + t.credit, 0)).toLocaleString('en-IN')}
                  </TableCell>
                  <TableCell className="text-right font-mono text-zinc-900 dark:text-white print:text-black">
                    ₹{Math.floor(statement.closingBalance || 0).toLocaleString('en-IN')}
                  </TableCell>
                </TableRow>
              </TableBody>
            </TableContainer>
          </div>

          {/* Mobile List Layout (Hidden in Print) */}
          <div className="grid grid-cols-1 gap-3 md:hidden print:hidden">
            {statement.transactions.map((t: any, index: number) => (
              <Card key={index} className="p-4 space-y-3.5 select-none hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white leading-tight font-heading">
                      {t.details || 'Milk Intake / Clearing'}
                    </h4>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[10px] text-zinc-400 font-mono">
                        {new Date(t.date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                      </span>
                      <Badge variant={t.type === 'Payment' || t.type === 'Payment Received' ? 'success' : 'info'}>
                        {t.type}
                      </Badge>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-zinc-805 dark:text-zinc-205 font-mono">
                    Bal: ₹{Math.floor(t.balance).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex justify-between items-center text-[11px] pt-2.5 border-t border-zinc-100 dark:border-zinc-800/60 font-mono">
                  <div>
                    <span className="text-zinc-450 dark:text-zinc-500">Debit (Sales):</span>{' '}
                    <span className="text-red-650 font-bold">
                      {t.debit > 0 ? `+₹${Math.floor(t.debit).toLocaleString('en-IN')}` : '-'}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-450 dark:text-zinc-500">Credit (Recv):</span>{' '}
                    <span className="text-emerald-600 font-bold">
                      {t.credit > 0 ? `-₹${Math.floor(t.credit).toLocaleString('en-IN')}` : '-'}
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Signatures & Footer Notice (Print Only) */}
          <div className="hidden print:flex justify-between items-end pt-12 mt-10 border-t border-zinc-300 text-xs">
            <div className="text-center">
              <div className="w-48 border-b border-zinc-400 mb-1"></div>
              <p className="font-semibold text-zinc-800">Customer Signature</p>
            </div>
            <div className="text-center">
              <div className="w-48 border-b border-zinc-400 mb-1"></div>
              <p className="font-semibold text-zinc-800">Authorized Signatory (Dairy)</p>
            </div>
          </div>
        </div>
      ) : (
        <Card className="p-12 text-center border-dashed border-zinc-300 dark:border-zinc-700 flex flex-col items-center justify-center">
          <ArrowLeftRight className="h-10 w-10 text-zinc-300 dark:text-zinc-650 mb-3" />
          <p className="text-sm font-semibold text-zinc-500">No statement generated</p>
          <p className="text-xs text-zinc-400 mt-1">Please select a customer and dates range above, then click Filter Records.</p>
        </Card>
      )}
    </div>
  );
}

export default function LedgerPage() {
  return (
    <Navigation>
      <Suspense fallback={<div className="text-center p-12 text-sm text-zinc-500">Loading ledger environment...</div>}>
        <LedgerContent />
      </Suspense>
    </Navigation>
  );
}
