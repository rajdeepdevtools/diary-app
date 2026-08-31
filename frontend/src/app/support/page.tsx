'use client';
// cspell:ignore Anupriya ANUPRIYA SABAR Arrangeman official tel
import React from 'react';
import { Navigation } from '../../components/Navigation';
import { Phone, Mail, Building, Info, FileText, Globe, CheckCircle } from 'lucide-react';
import { Card, Button } from '../../components/ui';

export default function SupportPage() {
  const supportPhone = '7301232069';
  const supportEmail = 'arrangemanofficial@gmail.com';
  const companyName = 'Arrangeman Enterprises';

  const handlePhoneCall = () => {
    window.open(`tel:${supportPhone}`, '_self');
  };

  const handleEmailCompose = () => {
    window.open(`mailto:${supportEmail}?subject=Anupriya%20Dairy%20ERP%20Support%20Request`, '_self');
  };

  const handleWhatsAppChat = () => {
    window.open(`https://api.whatsapp.com/send?phone=91${supportPhone}&text=Hello%20Support%20Team,%20I%20need%20help%20with%20my%20Anupriya%20Dairy%20ERP%20app.`, '_blank');
  };

  return (
    <Navigation>
      <div className="space-y-6 max-w-5xl mx-auto pb-12">
        {/* Page Header */}
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-white font-heading">Support & Help Desk</h1>
          <p className="text-zinc-500 text-xs sm:text-sm mt-1">Get expert assistance, learn about the software, and view terms of service</p>
        </div>

        {/* Info Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Support Contacts Card */}
          <Card className="p-6 flex flex-col justify-between space-y-6 bg-white dark:bg-zinc-900">
            <div>
              <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-600 mb-4 flex-shrink-0">
                <Building className="w-5 h-5" />
              </div>
              <h3 className="text-[10px] font-bold text-zinc-450 dark:text-zinc-500 uppercase tracking-wider mb-2">Developer & Support</h3>
              <p className="text-lg font-bold text-zinc-900 dark:text-white leading-tight mb-4">{companyName}</p>
              
              <div className="space-y-3.5">
                <div className="flex items-center gap-3 text-xs text-zinc-650 dark:text-zinc-400">
                  <Phone className="w-4 h-4 text-zinc-450 flex-shrink-0" />
                  <a href={`tel:${supportPhone}`} className="hover:underline font-mono hover:text-blue-600 font-semibold">{supportPhone}</a>
                </div>
                <div className="flex items-center gap-3 text-xs text-zinc-655 dark:text-zinc-400">
                  <Mail className="w-4 h-4 text-zinc-450 flex-shrink-0" />
                  <a href={`mailto:${supportEmail}`} className="hover:underline hover:text-blue-600 truncate font-semibold">{supportEmail}</a>
                </div>
                <div className="flex items-center gap-3 text-xs text-zinc-655 dark:text-zinc-400">
                  <Globe className="w-4 h-4 text-zinc-450 flex-shrink-0" />
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">arrangeman.com</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/60">
              <Button 
                onClick={handleWhatsAppChat} 
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs gap-2 py-2.5 border-transparent shadow-sm flex items-center justify-center"
              >
                <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.42 9.864-9.858.002-2.635-1.022-5.11-2.884-6.974C16.592 1.909 14.119.884 11.487.884 6.05 1.884 1.625 6.305 1.62 11.742c-.001 1.754.463 3.467 1.341 4.966L1.875 21.8l5.244-1.378-.472-.268z" />
                </svg>
                Chat on WhatsApp
              </Button>
              <Button onClick={handlePhoneCall} variant="secondary" className="w-full font-semibold text-xs gap-2 py-2.5 shadow-sm">
                <Phone className="w-3.5 h-3.5" /> Call Support
              </Button>
              <Button onClick={handleEmailCompose} variant="ghost" className="w-full font-semibold text-xs gap-2 py-2 shadow-none hover:bg-zinc-50 dark:hover:bg-zinc-800">
                <Mail className="w-3.5 h-3.5" /> Send Email
              </Button>
            </div>
          </Card>

          {/* Software Info Card */}
          <Card className="p-6 lg:col-span-2 flex flex-col justify-between bg-white dark:bg-zinc-900">
            <div>
              <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-600 mb-4 flex-shrink-0">
                <Info className="w-5 h-5" />
              </div>
              <h3 className="text-[10px] font-bold text-zinc-450 dark:text-zinc-500 uppercase tracking-wider mb-2">About This Software</h3>
              <p className="text-xl font-bold text-zinc-900 dark:text-white leading-tight mb-2">Anupriya Dairy ERP</p>
              
              <div className="mb-4">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                  Version 1.2.0 (PWA Active)
                </span>
              </div>

              <p className="text-zinc-500 dark:text-zinc-450 text-xs leading-relaxed mb-6">
                Designed and developed specifically for Anupriya Sabar Dairy, this ERP provides a modern, fast, and secure control panel to manage daily business operations. The application compiles as a Progressive Web App (PWA) to enable offline desktop and mobile installations.
              </p>

              <h4 className="text-xs font-bold text-zinc-700 dark:text-zinc-300 uppercase tracking-wide mb-3">Key Integrated Modules:</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-zinc-650 dark:text-zinc-400">
                <div className="flex items-start gap-2.5">
                  <CheckCircle className="w-4.5 h-4.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-zinc-800 dark:text-zinc-200">Milk Collection</strong>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-450 mt-0.5">Record entries, track cow/buffalo milk collection, manage rate tables, shifts, and bulk receipts.</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle className="w-4.5 h-4.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-zinc-800 dark:text-zinc-200">Billing Engine</strong>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-450 mt-0.5">Invoice cycle management with auto-generated summaries, custom ranges, and print options.</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle className="w-4.5 h-4.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-zinc-800 dark:text-zinc-200">Client Ledger</strong>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-450 mt-0.5">Transparent accounting details tracking, credit status updates, outstanding balance calculation.</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle className="w-4.5 h-4.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-zinc-800 dark:text-zinc-200">Instant Sharing</strong>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-450 mt-0.5">Share invoices and payment receipts directly via WhatsApp or standard SMS text redirection.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-zinc-150 dark:border-zinc-800/60 pt-4 mt-6 text-[10px] text-zinc-400">
              © {new Date().getFullYear()} {companyName}. All rights reserved.
            </div>
          </Card>
        </div>

        {/* Terms and Conditions */}
        <Card className="p-6 bg-white dark:bg-zinc-900">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-amber-500/10 rounded-lg flex items-center justify-center text-amber-600 flex-shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-805 dark:text-zinc-200 uppercase tracking-wider">Terms & Conditions</h3>
              <p className="text-[9px] text-zinc-450 uppercase tracking-wide">Last Updated: August 2026</p>
            </div>
          </div>

          <div className="bg-zinc-50 dark:bg-zinc-950/40 rounded-xl p-4 border border-zinc-150 dark:border-zinc-800/80 h-[200px] overflow-y-auto space-y-4 text-xs text-zinc-550 dark:text-zinc-400 leading-relaxed scrollbar-thin">
            <div>
              <h4 className="font-bold text-zinc-800 dark:text-zinc-200 mb-1">1. Acceptance of Terms</h4>
              <p>By using this software, you agree to comply with the terms and operational protocols set by Arrangeman Enterprises and Anupriya Sabar Dairy. This ERP is licensed exclusively for internal business management.</p>
            </div>
            
            <div>
              <h4 className="font-bold text-zinc-800 dark:text-zinc-200 mb-1">2. Data Entry & Accuracy</h4>
              <p>Users are solely responsible for ensuring the accuracy of all recorded milk collection metrics, rates, expenses, and customer payment receipts. The system relies on accurate logs to compile ledger statements.</p>
            </div>
            
            <div>
              <h4 className="font-bold text-zinc-800 dark:text-zinc-200 mb-1">3. Payment & Settlement</h4>
              <p>Recording payments (UPI or Cash) updates the respective client outstanding ledger and final invoice balances. The software is a ledger accounting aid, and physical/digital settlement is verified via banking channels.</p>
            </div>

            <div>
              <h4 className="font-bold text-zinc-800 dark:text-zinc-200 mb-1">4. PWA Installation & Local Cache</h4>
              <p>Installing this application as a PWA stores layout shells locally in the browser cache. Clearing storage or uninstalling the app may refresh static files. All operational records are synchronized securely with cloud databases.</p>
            </div>

            <div>
              <h4 className="font-bold text-zinc-800 dark:text-zinc-200 mb-1">5. Limitation of Liability</h4>
              <p>Arrangeman Enterprises is not liable for data entry mistakes, network connection drops, or device hardware issues that temporarily delay report synchronization. Support is available for query resolutions.</p>
            </div>
          </div>
        </Card>
      </div>
    </Navigation>
  );
}
