'use client';
// cspell:ignore ANUPRIYA SABAR PANSHUAHAR Anurudh Khanjahanpur Manpur Anupriya Sabar

import React, { useState, useEffect } from 'react';
import { Navigation } from '../../components/Navigation';
import { getSettings, updateSettings } from '../../services/settings.service';
import { Save, Building2 } from 'lucide-react';
import { Card, Button, Input } from '../../components/ui';

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    businessName: 'ANUPRIYA SABAR DIARY & PANSHUAHAR KENDRA',
    ownerName: 'Anurudh Kumar',
    mobile: '8651693758',
    email: '',
    address: 'Khanjahanpur, Near Petrol Tank, Manpur, Gaya - 823003, Bihar, India',
    gstNumber: '',
    defaultCowRate: 45,
    defaultBuffaloRate: 60,
    invoiceFooter: 'Thank you for your business. Anupriya Sabar Diary.'
  });

  useEffect(() => {
    getSettings()
      .then((res) => {
        if (res.success && res.data) {
          setSettings(res.data);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateSettings(settings);
      alert('🎉 Business Settings updated successfully!');
    } catch (err) {
      alert('Failed to update business settings');
    }
  };

  return (
    <Navigation>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-zinc-900 dark:text-white font-heading">
            <Building2 className="h-6 w-6 text-blue-600 dark:text-blue-400" /> ERP Configuration
          </h1>
          <p className="text-zinc-500 text-sm">Configure standard rates, company address details and billing templates</p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input 
                label="Business Name"
                value={settings.businessName}
                onChange={(e) => setSettings({...settings, businessName: e.target.value})}
              />
              <Input 
                label="Owner Name"
                value={settings.ownerName}
                onChange={(e) => setSettings({...settings, ownerName: e.target.value})}
              />
              <Input 
                label="Mobile Number"
                value={settings.mobile}
                onChange={(e) => setSettings({...settings, mobile: e.target.value})}
              />
              <Input 
                label="GST Number (Optional)"
                value={settings.gstNumber || ''}
                onChange={(e) => setSettings({...settings, gstNumber: e.target.value})}
              />
              <Input 
                label="Default Cow Rate (₹/L)"
                type="number"
                value={settings.defaultCowRate.toString()}
                onChange={(e) => setSettings({...settings, defaultCowRate: Number(e.target.value)})}
              />
              <Input 
                label="Default Buffalo Rate (₹/L)"
                type="number"
                value={settings.defaultBuffaloRate.toString()}
                onChange={(e) => setSettings({...settings, defaultBuffaloRate: Number(e.target.value)})}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-550 dark:text-zinc-400 uppercase tracking-wider mb-1.5">Business Address</label>
              <textarea 
                value={settings.address}
                onChange={(e) => setSettings({...settings, address: e.target.value})}
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 p-2.5 text-sm bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/30 transition-all outline-none"
                rows={3}
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" className="gap-2 px-6">
                <Save className="h-4 w-4" /> Save Configuration
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </Navigation>
  );
}
