'use client';

import React, { useState, useEffect } from 'react';
import { Navigation } from '../../components/Navigation';
import { getLicenseStatus, activateLicenseKey, LicenseStatus } from '../../services/license.service';
import { Key, ShieldCheck, AlertTriangle, CheckCircle2, Clock, Smartphone, Building2, Copy, Sparkles, MessageSquare, RefreshCw } from 'lucide-react';
import { Card, Button, Input, Badge } from '../../components/ui';

export default function LicensePage() {
  const [license, setLicense] = useState<LicenseStatus | null>(null);
  const [keyInput, setKeyInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [activating, setActivating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadStatus = async () => {
    try {
      setLoading(true);
      const res = await getLicenseStatus();
      setLicense(res.data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyInput.trim()) return;

    try {
      setActivating(true);
      setErrorMsg('');
      setSuccessMsg('');
      const res = await activateLicenseKey(keyInput.trim());
      setSuccessMsg(res.message || '🎉 License activated successfully!');
      setLicense(res.data);
      setKeyInput('');
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to activate license key.');
    } finally {
      setActivating(false);
    }
  };

  const copyKey = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <Navigation>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-heading flex items-center gap-2.5">
              <ShieldCheck className="w-7 h-7 text-blue-600 dark:text-blue-400" />
              Software License & Subscription
            </h1>
            <p className="text-zinc-500 text-sm">
              Manage your Anupriya Dairy ERP activation, trial duration, and renewals
            </p>
          </div>
          <Button variant="secondary" onClick={loadStatus} disabled={loading} className="gap-2">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh Status
          </Button>
        </div>

        {loading && !license ? (
          <div className="p-12 text-center text-zinc-400 space-y-2">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-sm">Fetching license authentication...</p>
          </div>
        ) : license ? (
          <div className="space-y-6">
            {/* Status Summary Banner */}
            <Card className={`p-6 border-2 transition-all ${
              license.isExpired 
                ? 'bg-red-500/5 border-red-500/30 dark:border-red-500/20' 
                : license.isTrial 
                  ? 'bg-amber-500/5 border-amber-500/30 dark:border-amber-500/20' 
                  : 'bg-emerald-500/5 border-emerald-500/30 dark:border-emerald-500/20'
            }`}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <Badge variant={license.isExpired ? 'danger' : license.isTrial ? 'warning' : 'success'} className="px-3 py-1 text-xs">
                      {license.isExpired ? 'EXPIRED' : license.isTrial ? '10-DAY FREE TRIAL' : 'ACTIVE SUBSCRIPTION'}
                    </Badge>
                    <span className="text-xs text-zinc-400 font-mono">Plan: {license.planType}</span>
                  </div>

                  <h2 className="text-2xl font-black text-zinc-900 dark:text-white font-heading">
                    {license.isExpired 
                      ? 'License Has Expired' 
                      : `${license.daysRemaining} Day(s) Remaining`}
                  </h2>

                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Valid from <strong>{new Date(license.startDate).toLocaleDateString('en-GB')}</strong> to{' '}
                    <strong>{new Date(license.expiryDate).toLocaleDateString('en-GB')}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <a
                    href={`https://wa.me/917301232069?text=${encodeURIComponent(`Namaskar, mujhe Anupriya Dairy ERP ka license renew / activate karwana hai. Client: ${license.clientName}, Machine ID: ${license.instanceId}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition shadow-xs"
                  >
                    <MessageSquare className="w-4 h-4" /> Get / Renew License Key
                  </a>
                </div>
              </div>
            </Card>

            {/* License Metadata Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="p-5 space-y-4">
                <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-blue-500" />
                  Licensed To
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Business / Dairy Name:</span>
                    <span className="font-semibold text-zinc-900 dark:text-white">{license.clientName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Registered Phone:</span>
                    <span className="font-semibold text-zinc-900 dark:text-white font-mono">{license.clientMobile}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Installation ID:</span>
                    <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded">
                      {license.instanceId}
                    </span>
                  </div>
                </div>
              </Card>

              <Card className="p-5 space-y-4">
                <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-emerald-500" />
                  Subscription Details
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Current Plan:</span>
                    <span className="font-bold text-zinc-900 dark:text-white">{license.planType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Status:</span>
                    <span className={`font-bold ${license.isActive ? 'text-emerald-600' : 'text-red-600'}`}>
                      {license.isActive ? 'Active (Operational)' : 'Lapsed / Expired'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-500">Active Key:</span>
                    <button
                      onClick={() => copyKey(license.licenseKey)}
                      className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-mono"
                    >
                      {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? 'Copied' : `${license.licenseKey.substring(0, 16)}...`}
                    </button>
                  </div>
                </div>
              </Card>
            </div>

            {/* License Key Activation Form */}
            <Card className="p-6 space-y-4 border-blue-500/20 shadow-md">
              <div className="flex items-center gap-2">
                <Key className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white font-heading">
                  Activate / Upgrade License
                </h2>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Enter your genuine license key provided by the developer to extend your validity or unlock full access.
              </p>

              {successMsg && (
                <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              {errorMsg && (
                <div className="p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl text-red-800 dark:text-red-300 text-xs font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleActivate} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1.5">
                    Enter License Key
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ANP-YEARLY-1756700000-8F92A1"
                    value={keyInput}
                    onChange={(e) => setKeyInput(e.target.value)}
                    className="w-full font-mono text-sm tracking-wide p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition uppercase"
                  />
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                  <Button type="submit" disabled={activating || !keyInput.trim()} className="w-full sm:w-auto px-6 py-2.5 gap-2">
                    <Sparkles className="w-4 h-4" />
                    {activating ? 'Validating Key...' : 'Activate License Now'}
                  </Button>

                  <p className="text-xs text-zinc-400 text-center sm:text-right">
                    Developer Helpline: <span className="font-bold text-zinc-700 dark:text-zinc-300">+91 7301232069</span>
                  </p>
                </div>
              </form>
            </Card>
          </div>
        ) : null}
      </div>
    </Navigation>
  );
}
