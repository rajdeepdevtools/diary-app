import { Request, Response, NextFunction } from 'express';
import { LicenseService } from '../services/license.service';

export const getLicenseStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const status = await LicenseService.getLicenseStatus();
    res.status(200).json({
      success: true,
      data: status
    });
  } catch (error) {
    next(error);
  }
};

export const activateLicense = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { licenseKey } = req.body;
    if (!licenseKey || typeof licenseKey !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid license key string.'
      });
    }

    const updatedStatus = await LicenseService.activateKey(licenseKey);
    res.status(200).json({
      success: true,
      data: updatedStatus,
      message: `🎉 License activated successfully! Plan: ${updatedStatus.planType} (Valid for ${updatedStatus.daysRemaining} days)`
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to activate license key.'
    });
  }
};

export const generateLicenseKey = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { clientName = 'Anupriya Sabar Dairy', clientMobile = '+917301232069', planType = 'Yearly', daysValid = 365, adminSecret } = req.body;

    const expectedSecret = process.env.LICENSE_SECRET || 'ANUPRIYA_MASTER_DEV_SECRET_2026_DAIRY_ERP';
    if (adminSecret !== expectedSecret) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized: Invalid developer admin secret.'
      });
    }

    const result = LicenseService.generateKey({
      clientName,
      clientMobile,
      planType,
      daysValid: Number(daysValid)
    });

    res.status(200).json({
      success: true,
      data: {
        licenseKey: result.key,
        clientName,
        clientMobile,
        planType,
        expiryDate: result.expiryDate,
        daysValid: Number(daysValid)
      },
      message: 'License key generated successfully'
    });
  } catch (error) {
    next(error);
  }
};
