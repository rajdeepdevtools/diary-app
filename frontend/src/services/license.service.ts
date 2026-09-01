import api from './api';

export interface LicenseStatus {
  isInitialized: boolean;
  licenseKey: string;
  clientName: string;
  clientMobile: string;
  planType: 'Trial' | 'Monthly' | 'Yearly' | 'Lifetime';
  startDate: string;
  expiryDate: string;
  daysRemaining: number;
  totalTrialDays?: number;
  daysPassed?: number;
  isTrial: boolean;
  isActive: boolean;
  isExpired: boolean;
  instanceId: string;
  warningNotice?: string;
}

export const getLicenseStatus = async () => {
  const res = await api.get<{ success: boolean; data: LicenseStatus }>('/license/status');
  return res.data;
};

export const activateLicenseKey = async (licenseKey: string) => {
  const res = await api.post<{ success: boolean; data: LicenseStatus; message: string }>('/license/activate', {
    licenseKey
  });
  return res.data;
};
