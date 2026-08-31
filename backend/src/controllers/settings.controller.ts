import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { Business } from '../models/Business';

export const getSettings = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    let settings = await Business.findOne();
    if (!settings) {
      // Create defaults if not exists
      settings = new Business();
      await settings.save();
    }
    res.status(200).json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

export const updateSettings = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { businessName, ownerName, mobile, email, address, logoUrl, invoiceFooter, gstNumber, defaultCowRate, defaultBuffaloRate } = req.body;
    let settings = await Business.findOne();
    if (!settings) {
      settings = new Business();
    }

    settings.businessName = businessName ?? settings.businessName;
    settings.ownerName = ownerName ?? settings.ownerName;
    settings.mobile = mobile ?? settings.mobile;
    settings.email = email ?? settings.email;
    settings.address = address ?? settings.address;
    settings.logoUrl = logoUrl ?? settings.logoUrl;
    settings.invoiceFooter = invoiceFooter ?? settings.invoiceFooter;
    settings.gstNumber = gstNumber ?? settings.gstNumber;
    settings.defaultCowRate = defaultCowRate ?? settings.defaultCowRate;
    settings.defaultBuffaloRate = defaultBuffaloRate ?? settings.defaultBuffaloRate;

    await settings.save();
    res.status(200).json({ success: true, data: settings, message: 'Settings updated successfully' });
  } catch (error) {
    next(error);
  }
};
