'use client';
// cspell:ignore Cust

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Navigation } from '../../components/Navigation';
import { getCustomers, getCustomerLedger } from '../../services/customer.service';
import { Printer, FileSpreadsheet, ArrowLeftRight } from 'lucide-react';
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

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center print:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-heading">Account Ledgers</h1>
          <p className="text-zinc-500 text-sm">Generate, audit, and print customer financial ledger statements</p>
        </div>
        {statement && (
          <Button variant="secondary" onClick={() => window.print()} className="gap-2">
            <Printer className="h-4 w-4" /> Print Ledger Statement
          </Button>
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
          {/* Statement Branding / Summary Banner */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border border-zinc-200 dark:border-zinc-800 p-5 rounded-xl bg-zinc-50 dark:bg-zinc-900/50 text-center md:text-left">
            <div className="space-y-1">
              <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold">Opening Balance</p>
              <p className="text-xl font-bold font-mono text-zinc-900 dark:text-zinc-50">₹{statement.openingBalance.toLocaleString('en-IN')}</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold">Total Sales (Debit)</p>
              <p className="text-xl font-bold font-mono text-red-650">₹{statement.transactions.filter((t: any) => t.debit > 0).reduce((sum: number, t: any) => sum + t.debit, 0).toLocaleString('en-IN')}</p>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-bold">Closing Balance (Outstanding)</p>
              <p className="text-xl font-black font-mono text-red-700">₹{statement.closingBalance.toLocaleString('en-IN')}</p>
            </div>
          </div>

          {/* Ledger Table */}
          <div className="hidden md:block">
            <TableContainer>
              <TableHeader>
                <TableRow>
                  <TableHeaderCell>Date</TableHeaderCell>
                  <TableHeaderCell>Type</TableHeaderCell>
                  <TableHeaderCell>Details</TableHeaderCell>
                  <TableHeaderCell className="text-right">Debit (Sales)</TableHeaderCell>
                  <TableHeaderCell className="text-right">Credit (Received)</TableHeaderCell>
                  <TableHeaderCell className="text-right">Balance</TableHeaderCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {statement.transactions.map((t: any, index: number) => (
                  <TableRow key={index}>
                    <TableCell className="font-mono text-xs">{new Date(t.date).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Badge variant={t.type === 'Payment' ? 'success' : 'info'}>{t.type}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-zinc-550 max-w-xs truncate">{t.details}</TableCell>
                    <TableCell className="text-right font-medium text-red-600 font-mono">
                      {t.debit > 0 ? `+₹${t.debit.toLocaleString('en-IN')}` : '-'}
                    </TableCell>
                    <TableCell className="text-right font-medium text-emerald-600 font-mono">
                      {t.credit > 0 ? `-₹${t.credit.toLocaleString('en-IN')}` : '-'}
                    </TableCell>
                    <TableCell className="text-right font-bold text-zinc-900 dark:text-white font-mono">
                      ₹{t.balance.toLocaleString('en-IN')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </TableContainer>
          </div>

          {/* Mobile List Layout */}
          <div className="grid grid-cols-1 gap-3 md:hidden print:hidden">
            {statement.transactions.map((t: any, index: number) => (
              <Card key={index} className="p-4 space-y-3.5 select-none hover:border-zinc-300 dark:hover:border-zinc-700 transition-all">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white leading-tight font-heading">
                      {t.details || 'Milk Intake / Clearing'}
                    </h4>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[10px] text-zinc-400 font-mono">{new Date(t.date).toLocaleDateString()}</span>
                      <Badge variant={t.type === 'Payment' ? 'success' : 'info'}>{t.type}</Badge>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-zinc-805 dark:text-zinc-205 font-mono">
                    Bal: ₹{t.balance.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex justify-between items-center text-[11px] pt-2.5 border-t border-zinc-100 dark:border-zinc-800/60 font-mono">
                  <div>
                    <span className="text-zinc-450 dark:text-zinc-500">Debit (Sales):</span>{' '}
                    <span className="text-red-650 font-bold">
                      {t.debit > 0 ? `+₹${t.debit.toLocaleString('en-IN')}` : '-'}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-450 dark:text-zinc-500">Credit (Recv):</span>{' '}
                    <span className="text-emerald-600 font-bold">
                      {t.credit > 0 ? `-₹${t.credit.toLocaleString('en-IN')}` : '-'}
                    </span>
                  </div>
                </div>
              </Card>
            ))}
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
