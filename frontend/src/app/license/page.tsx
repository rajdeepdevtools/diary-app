'use client';

import React, { useState, useEffect } from 'react';
import { Navigation } from '../../components/Navigation';
import { getLicenseStatus, activateLicenseKey, LicenseStatus } from '../../services/license.service';
import { 
  Key, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Building2, 
  Copy, 
  Sparkles, 
  MessageSquare, 
  RefreshCw, 
  Phone, 
  HelpCircle,
  Check
} from 'lucide-react';
import { Card, Button, Badge } from '../../components/ui';

// Fallback initial license state so the page NEVER renders a blank empty screen
const DEFAULT_FALLBACK_LICENSE: LicenseStatus = {
  isInitialized: true,
  licenseKey: 'ANP-TRIAL-1789119205-4BB4F99B',
  clientName: 'Anupriya Sabar Dairy',
  clientMobile: '+91 8551693758',
  planType: 'Trial',
  startDate: new Date().toISOString(),
  expiryDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
  daysRemaining: 10,
  totalTrialDays: 10,
  daysPassed: 0,
  isTrial: true,
  isActive: true,
  isExpired: false,
  instanceId: 'ANP-INST-A68D5BF5',
  warningNotice: undefined
};

export default function LicensePage() {
  const [license, setLicense] = useState<LicenseStatus>(DEFAULT_FALLBACK_LICENSE);
  const [keyInput, setKeyInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [activating, setActivating] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [syncError, setSyncError] = useState<string | null>(null);

  const loadStatus = async () => {
    try {
      setLoading(true);
      setSyncError(null);
      const res = await getLicenseStatus();
      if (res && res.data) {
        setLicense(res.data);
      }
    } catch (err: any) {
      console.warn('Could not sync with live license server, using local fallback state:', err);
      setSyncError('Live sync unavailable. Displaying local license state.');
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
      if (res.data) {
        setLicense(res.data);
      }
      setKeyInput('');
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to validate or activate license key.');
    } finally {
      setActivating(false);
    }
  };

  const copyToClipboard = (text: string, type: 'key' | 'id') => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      if (type === 'key') {
        setCopiedKey(true);
        setTimeout(() => setCopiedKey(false), 2500);
      } else {
        setCopiedId(true);
        setTimeout(() => setCopiedId(false), 2500);
      }
    }
  };

  const totalTrialDays = license.totalTrialDays || 10;
  const daysRemaining = Math.max(0, license.daysRemaining);
  const daysPassed = license.daysPassed ?? Math.max(0, totalTrialDays - daysRemaining);
  const trialProgressPercent = Math.min(100, Math.max(5, Math.round((daysRemaining / totalTrialDays) * 100)));

  return (
    <Navigation>
      <div className="max-w-4xl mx-auto space-y-6 pb-12">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wider uppercase bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
                ERP Authentication
              </span>
              {license.isTrial && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold tracking-wider uppercase bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> 10-Day Free Trial
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white font-heading flex items-center gap-2.5 mt-1.5">
              <ShieldCheck className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              Software License & Subscription
            </h1>
            <p className="text-zinc-500 text-xs sm:text-sm mt-1">
              Check your active ERP trial days, view machine identifier, and enter renewal keys
            </p>
          </div>
          <Button 
            variant="secondary" 
            onClick={loadStatus} 
            disabled={loading} 
            className="gap-2 text-xs font-bold py-2.5 px-4 shadow-sm self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-600' : ''}`} /> 
            {loading ? 'Checking...' : 'Refresh Status'}
          </Button>
        </div>

        {/* Sync Status Banner if offline/connecting */}
        {syncError && (
          <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 rounded-xl text-amber-800 dark:text-amber-300 text-xs font-semibold flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <span>{syncError}</span>
            </div>
            <button 
              onClick={loadStatus}
              className="underline hover:text-amber-950 dark:hover:text-white font-bold whitespace-nowrap text-[11px]"
            >
              Retry Live Sync
            </button>
          </div>
        )}

        {/* Primary Trial & License Status Banner */}
        <Card className={`p-6 sm:p-7 border-2 transition-all shadow-md relative overflow-hidden ${
          license.isExpired 
            ? 'bg-red-500/5 border-red-500/30 dark:border-red-500/20' 
            : license.isTrial 
              ? 'bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent border-amber-500/40 dark:border-amber-500/30' 
              : 'bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent border-emerald-500/40 dark:border-emerald-500/30'
        }`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="space-y-3 max-w-xl">
              <div className="flex items-center gap-3 flex-wrap">
                <Badge 
                  variant={license.isExpired ? 'danger' : license.isTrial ? 'warning' : 'success'} 
                  className="px-3 py-1 text-xs font-extrabold uppercase tracking-wide shadow-sm"
                >
                  {license.isExpired 
                    ? 'LICENSE EXPIRED' 
                    : license.isTrial 
                      ? '10-DAY FREE TRIAL ACTIVE' 
                      : `${license.planType.toUpperCase()} SUBSCRIPTION ACTIVE`}
                </Badge>
                <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono bg-white dark:bg-zinc-800 px-2 py-0.5 rounded border border-zinc-200 dark:border-zinc-700">
                  Plan: <strong>{license.planType}</strong>
                </span>
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white font-heading tracking-tight">
                  {license.isExpired 
                    ? 'Trial Duration Expired' 
                    : license.isTrial
                      ? `${daysRemaining} Day(s) Free Trial Remaining Today`
                      : `${daysRemaining} Day(s) Remaining`}
                </h2>
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                  Active for <strong>{license.clientName}</strong>. Valid from{' '}
                  <strong>{new Date(license.startDate).toLocaleDateString('en-GB')}</strong> to{' '}
                  <strong>{new Date(license.expiryDate).toLocaleDateString('en-GB')}</strong>.
                </p>
              </div>

              {/* Visual 10-Day Trial Progress Bar */}
              {license.isTrial && !license.isExpired && (
                <div className="pt-2 space-y-1.5">
                  <div className="flex justify-between items-center text-[11px] font-bold">
                    <span className="text-amber-700 dark:text-amber-300 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> Day {Math.min(10, daysPassed + 1)} of 10
                    </span>
                    <span className="text-zinc-500 dark:text-zinc-400 font-mono">
                      {daysRemaining} day{daysRemaining === 1 ? '' : 's'} remaining
                    </span>
                  </div>
                  <div className="w-full h-3 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden p-0.5 border border-zinc-300/50 dark:border-zinc-700/50">
                    <div 
                      className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full transition-all duration-500 shadow-sm"
                      style={{ width: `${trialProgressPercent}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 flex-shrink-0">
              <a
                href={`https://wa.me/917301232069?text=${encodeURIComponent(`Namaskar, mujhe Anupriya Dairy ERP ka license activate / renew karwana hai.\nClient: ${license.clientName}\nMachine ID: ${license.instanceId}\nMobile: ${license.clientMobile}`)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold px-4 py-3 rounded-xl transition shadow-md hover:scale-[1.02] active:scale-[0.98]"
              >
                <MessageSquare className="w-4 h-4" /> Renew / Activate via WhatsApp
              </a>

              <a
                href="tel:7301232069"
                className="inline-flex items-center justify-center gap-2 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-800 dark:text-white border border-zinc-200 dark:border-zinc-700 text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl transition shadow-xs"
              >
                <Phone className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> Call Developer Helpline
              </a>
            </div>
          </div>
        </Card>

        {/* License Metadata Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-5 space-y-4">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-blue-500" />
              Licensed Machine & Client
            </h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between items-center pb-1.5 border-b border-zinc-100 dark:border-zinc-800/60">
                <span className="text-zinc-500 text-xs">Dairy Business:</span>
                <span className="font-bold text-zinc-900 dark:text-white">{license.clientName}</span>
              </div>
              <div className="flex justify-between items-center pb-1.5 border-b border-zinc-100 dark:border-zinc-800/60">
                <span className="text-zinc-500 text-xs">Registered Mobile:</span>
                <span className="font-semibold text-zinc-900 dark:text-white font-mono text-xs">{license.clientMobile}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-zinc-500 text-xs">Installation Machine ID:</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800">
                    {license.instanceId}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(license.instanceId, 'id')}
                    className="p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-white rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
                    title="Copy Machine ID"
                  >
                    {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-5 space-y-4">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-emerald-500" />
              Active Key & Status
            </h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between items-center pb-1.5 border-b border-zinc-100 dark:border-zinc-800/60">
                <span className="text-zinc-500 text-xs">Operational Status:</span>
                <span className={`font-bold text-xs flex items-center gap-1.5 ${license.isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                  {license.isActive ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" /> Full Operational Access
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-3.5 h-3.5" /> Locked / Expired
                    </>
                  )}
                </span>
              </div>
              <div className="flex justify-between items-center pb-1.5 border-b border-zinc-100 dark:border-zinc-800/60">
                <span className="text-zinc-500 text-xs">Plan Type:</span>
                <span className="font-bold text-zinc-900 dark:text-white text-xs">{license.planType}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-zinc-500 text-xs">Active License Key:</span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(license.licenseKey, 'key')}
                  className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-mono font-semibold"
                >
                  {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedKey ? 'Copied to Clipboard' : `${license.licenseKey.substring(0, 18)}...`}
                </button>
              </div>
            </div>
          </Card>
        </div>

        {/* License Key Activation Form */}
        <Card className="p-6 sm:p-7 space-y-4 border-blue-500/20 shadow-md">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-600">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white font-heading">
                Enter Activation / Upgrade Key
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Enter your genuine license key provided by the developer to activate Yearly or Lifetime subscription.
              </p>
            </div>
          </div>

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

          <form onSubmit={handleActivate} className="space-y-4 pt-2">
            <div>
              <label className="block text-xs font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider mb-1.5">
                License Key
              </label>
              <input
                type="text"
                required
                placeholder="e.g. ANP-YEARLY-1819795827-E32DB6F1"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                className="w-full font-mono text-sm tracking-wide p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition uppercase shadow-inner"
              />
              <p className="text-[11px] text-zinc-400 mt-1">
                Keys are provided upon subscription renewal or direct purchase.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <Button 
                type="submit" 
                disabled={activating || !keyInput.trim()} 
                className="w-full sm:w-auto px-7 py-3 gap-2 font-bold text-xs"
              >
                <Sparkles className="w-4 h-4" />
                {activating ? 'Validating & Activating...' : 'Activate License Now'}
              </Button>

              <div className="text-xs text-zinc-500 text-center sm:text-right">
                <span>Developer Helpline: </span>
                <a href="tel:7301232069" className="font-bold text-blue-600 dark:text-blue-400 hover:underline">
                  +91 7301232069
                </a>
              </div>
            </div>
          </form>
        </Card>

        {/* Software Support & Genuine License Details */}
        <Card className="p-6 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 space-y-3">
          <div className="flex items-center gap-2 text-zinc-800 dark:text-zinc-200 font-bold text-sm font-heading">
            <HelpCircle className="w-4 h-4 text-blue-600" />
            <span>How to get a genuine license key?</span>
          </div>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            1. Note down your Installation ID: <strong className="font-mono text-zinc-800 dark:text-zinc-200">{license.instanceId}</strong><br />
            2. Contact Arrangeman Enterprises via WhatsApp (+91 7301232069) or Phone call.<br />
            3. Upon payment confirmation, you will instantly receive your verified license key to paste above.
          </p>
        </Card>
      </div>
    </Navigation>
  );
}
