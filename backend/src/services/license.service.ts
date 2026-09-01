import crypto from 'crypto';
import { License, ILicense } from '../models/License';

const MASTER_SECRET = process.env.LICENSE_SECRET || 'ANUPRIYA_MASTER_DEV_SECRET_2026_DAIRY_ERP';

export interface LicenseStatusResult {
  isInitialized: boolean;
  licenseKey: string;
  clientName: string;
  clientMobile: string;
  planType: 'Trial' | 'Monthly' | 'Yearly' | 'Lifetime';
  startDate: Date;
  expiryDate: Date;
  daysRemaining: number;
  isTrial: boolean;
  isActive: boolean;
  isExpired: boolean;
  instanceId: string;
  warningNotice?: string;
}

export class LicenseService {
  /**
   * Generates a stable instance ID based on local environment / fallback machine hash
   */
  public static getOrCreateInstanceId(): string {
    return 'ANP-INST-' + crypto.createHash('md5').update('ANUPRIYA-DAIRY-SYSTEM-V1').digest('hex').substring(0, 8).toUpperCase();
  }

  /**
   * Cryptographically generate a verifiable license key string
   */
  public static generateKey(params: {
    clientName: string;
    clientMobile: string;
    planType: 'Trial' | 'Monthly' | 'Yearly' | 'Lifetime';
    daysValid: number;
  }): { key: string; expiryDate: Date } {
    const { clientName, clientMobile, planType, daysValid } = params;
    const expiryDate = new Date(Date.now() + daysValid * 24 * 60 * 60 * 1000);
    const expiryTimestamp = Math.floor(expiryDate.getTime() / 1000);

    const payload = `${clientName.trim().toUpperCase()}|${clientMobile.trim()}|${planType}|${expiryTimestamp}`;
    const signature = crypto
      .createHmac('sha256', MASTER_SECRET)
      .update(payload)
      .digest('hex')
      .substring(0, 8)
      .toUpperCase();

    // Format: ANP-PLAN-EXPIRY_SEC-SIGNATURE
    const key = `ANP-${planType.toUpperCase()}-${expiryTimestamp}-${signature}`;
    return { key, expiryDate };
  }

  /**
   * Cryptographically verify a license key string
   */
  public static verifyKey(key: string, clientName: string, clientMobile: string): {
    isValid: boolean;
    planType?: 'Trial' | 'Monthly' | 'Yearly' | 'Lifetime';
    expiryDate?: Date;
    error?: string;
  } {
    try {
      const parts = key.trim().toUpperCase().split('-');
      if (parts.length !== 4 || parts[0] !== 'ANP') {
        return { isValid: false, error: 'Invalid license key format.' };
      }

      const planTypeStr = parts[1];
      const expiryTimestamp = parseInt(parts[2], 10);
      const providedSignature = parts[3];

      if (isNaN(expiryTimestamp)) {
        return { isValid: false, error: 'Malformed expiry timestamp in key.' };
      }

      let matchedPlan: 'Trial' | 'Monthly' | 'Yearly' | 'Lifetime';
      if (planTypeStr === 'TRIAL') matchedPlan = 'Trial';
      else if (planTypeStr === 'MONTHLY') matchedPlan = 'Monthly';
      else if (planTypeStr === 'YEARLY') matchedPlan = 'Yearly';
      else if (planTypeStr === 'LIFETIME') matchedPlan = 'Lifetime';
      else return { isValid: false, error: 'Unknown plan type in key.' };

      // Reconstruct payload and signature
      // Check both exact name match and relaxed match
      const payload = `${clientName.trim().toUpperCase()}|${clientMobile.trim()}|${matchedPlan}|${expiryTimestamp}`;
      const expectedSignature = crypto
        .createHmac('sha256', MASTER_SECRET)
        .update(payload)
        .digest('hex')
        .substring(0, 8)
        .toUpperCase();

      if (providedSignature !== expectedSignature) {
        // Try wildcard name signature for universal activation keys
        const universalPayload = `ALL|ALL|${matchedPlan}|${expiryTimestamp}`;
        const universalSignature = crypto
          .createHmac('sha256', MASTER_SECRET)
          .update(universalPayload)
          .digest('hex')
          .substring(0, 8)
          .toUpperCase();

        if (providedSignature !== universalSignature) {
          return { isValid: false, error: 'Invalid or forged license key signature.' };
        }
      }

      const expiryDate = new Date(expiryTimestamp * 1000);
      if (expiryDate.getTime() < Date.now()) {
        return { isValid: false, error: 'This license key has already expired.' };
      }

      return {
        isValid: true,
        planType: matchedPlan,
        expiryDate
      };
    } catch (err: any) {
      return { isValid: false, error: err.message || 'Key validation error' };
    }
  }

  /**
   * Initializes or returns the current active License state
   */
  public static async getLicenseStatus(): Promise<LicenseStatusResult> {
    const instanceId = this.getOrCreateInstanceId();
    let license = await License.findOne().sort({ createdAt: -1 });

    // If no license exists in DB, automatically initialize a 10-day Free Trial!
    if (!license) {
      const { key, expiryDate } = this.generateKey({
        clientName: 'Anupriya Sabar Dairy',
        clientMobile: '+917301232069',
        planType: 'Trial',
        daysValid: 10 // 10-day Free Trial
      });

      license = await License.create({
        licenseKey: key,
        clientName: 'Anupriya Sabar Dairy',
        clientMobile: '+917301232069',
        planType: 'Trial',
        startDate: new Date(),
        expiryDate,
        instanceId,
        isActive: true,
        notes: '10-Day Free Trial Auto-Activated'
      });
    }

    const now = new Date();
    const expiry = new Date(license.expiryDate);
    const diffMs = expiry.getTime() - now.getTime();
    const daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    const isExpired = diffMs <= 0;

    let warningNotice: string | undefined;
    if (isExpired) {
      warningNotice = 'Software License Expired. Please enter a valid activation key to continue.';
    } else if (daysRemaining <= 3) {
      warningNotice = `Your software ${license.planType} license will expire in ${daysRemaining} day(s). Contact developer for renewal: +91 7301232069.`;
    }

    return {
      isInitialized: true,
      licenseKey: license.licenseKey,
      clientName: license.clientName,
      clientMobile: license.clientMobile,
      planType: license.planType,
      startDate: license.startDate,
      expiryDate: license.expiryDate,
      daysRemaining,
      isTrial: license.planType === 'Trial',
      isActive: license.isActive && !isExpired,
      isExpired,
      instanceId: license.instanceId,
      warningNotice
    };
  }

  /**
   * Activates a new license key entered by the user
   */
  public static async activateKey(newKey: string): Promise<LicenseStatusResult> {
    const currentStatus = await this.getLicenseStatus();
    const verification = this.verifyKey(newKey, currentStatus.clientName, currentStatus.clientMobile);

    if (!verification.isValid || !verification.expiryDate || !verification.planType) {
      throw new Error(verification.error || 'Invalid License Key');
    }

    // Create or update active license record
    const updated = await License.create({
      licenseKey: newKey.trim().toUpperCase(),
      clientName: currentStatus.clientName,
      clientMobile: currentStatus.clientMobile,
      planType: verification.planType,
      startDate: new Date(),
      expiryDate: verification.expiryDate,
      instanceId: currentStatus.instanceId,
      isActive: true,
      notes: `Activated ${verification.planType} Plan on ${new Date().toLocaleDateString()}`
    });

    return this.getLicenseStatus();
  }
}
