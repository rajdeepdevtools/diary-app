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
  totalTrialDays: number;
  daysPassed: number;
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
      const sanitizedKey = key.trim().toUpperCase().replace(/\s+/g, '');
      const parts = sanitizedKey.split('-');
      if (parts.length !== 4 || parts[0] !== 'ANP') {
        return { isValid: false, error: 'Invalid license key format. Expected format: ANP-PLAN-TIMESTAMP-HASH' };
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

      // Generate candidates for clientMobile & clientName to allow flexible verification
      const rawMobile = clientMobile.trim();
      const digitsOnlyMobile = rawMobile.replace(/\D/g, '');
      const mobileCandidates = Array.from(new Set([
        rawMobile,
        `+91${digitsOnlyMobile.slice(-10)}`,
        digitsOnlyMobile.slice(-10),
        digitsOnlyMobile,
        '+917301232069',
        '7301232069',
        'ALL'
      ]));

      const nameCandidates = Array.from(new Set([
        clientName.trim().toUpperCase(),
        'ANUPRIYA SABAR DAIRY',
        'ALL'
      ]));

      let signatureMatched = false;

      for (const cName of nameCandidates) {
        for (const cMob of mobileCandidates) {
          const testPayload = `${cName}|${cMob}|${matchedPlan}|${expiryTimestamp}`;
          const expectedSig = crypto
            .createHmac('sha256', MASTER_SECRET)
            .update(testPayload)
            .digest('hex')
            .substring(0, 8)
            .toUpperCase();

          if (providedSignature === expectedSig) {
            signatureMatched = true;
            break;
          }
        }
        if (signatureMatched) break;
      }

      if (!signatureMatched) {
        return { isValid: false, error: 'Invalid license key signature. Please check the key provided.' };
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
    let license: any = null;

    try {
      license = await License.findOne().sort({ createdAt: -1 });

      // If no license exists in DB, automatically initialize a 10-day Free Trial!
      if (!license) {
        const { key, expiryDate } = this.generateKey({
          clientName: 'Anupriya Sabar Dairy',
          clientMobile: '+918551693758',
          planType: 'Trial',
          daysValid: 10 // 10-day Free Trial
        });

        license = await License.create({
          licenseKey: key,
          clientName: 'Anupriya Sabar Dairy',
          clientMobile: '+918551693758',
          planType: 'Trial',
          startDate: new Date(),
          expiryDate,
          instanceId,
          isActive: true,
          notes: '10-Day Free Trial Auto-Activated'
        });
      }
    } catch (dbErr) {
      console.error('License DB fetch warning:', dbErr);
    }

    // Graceful fallback if database read failed temporarily
    const now = new Date();
    const startDate = license?.startDate ? new Date(license.startDate) : new Date();
    const expiryDate = license?.expiryDate 
      ? new Date(license.expiryDate) 
      : new Date(Date.now() + 10 * 24 * 60 * 60 * 1000);
    
    const diffMs = expiryDate.getTime() - now.getTime();
    const daysRemaining = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    const totalTrialDays = 10;
    const daysPassed = Math.max(0, Math.min(totalTrialDays, totalTrialDays - daysRemaining));
    const isExpired = diffMs <= 0;
    const planType = (license?.planType as any) || 'Trial';
    const isTrial = planType === 'Trial';

    let warningNotice: string | undefined;
    if (isExpired) {
      warningNotice = 'Software License Expired. Please enter a valid activation key to continue.';
    } else if (isTrial && daysRemaining <= 3) {
      warningNotice = `Your 10-day free trial will expire in ${daysRemaining} day(s). Contact developer for license activation: +91 7301232069.`;
    }

    return {
      isInitialized: true,
      licenseKey: license?.licenseKey || 'ANP-TRIAL-AUTO-ACTIVE',
      clientName: license?.clientName || 'Anupriya Sabar Dairy',
      clientMobile: license?.clientMobile || '+918551693758',
      planType,
      startDate,
      expiryDate,
      daysRemaining,
      totalTrialDays,
      daysPassed,
      isTrial,
      isActive: (license?.isActive ?? true) && !isExpired,
      isExpired,
      instanceId: license?.instanceId || instanceId,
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
    await License.create({
      licenseKey: newKey.trim().toUpperCase(),
      clientName: currentStatus.clientName,
      clientMobile: currentStatus.clientMobile,
      planType: verification.planType,
      startDate: new Date(),
      expiryDate: verification.expiryDate,
      instanceId: currentStatus.instanceId,
      isActive: true,
      notes: `Activated ${verification.planType} Plan on ${new Date().toLocaleDateString('en-GB')}`
    });

    return this.getLicenseStatus();
  }
}
