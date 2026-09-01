import { Request, Response, NextFunction } from 'express';
import { LicenseService } from '../services/license.service';

/**
 * Middleware to enforce active software license.
 * Allows all GET requests (read-only) even if expired, but blocks mutations (POST/PUT/DELETE)
 * when the 10-day trial or paid subscription has lapsed.
 */
export const checkLicense = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Exempt license endpoints and authentication from blocking
    if (req.path.startsWith('/api/license') || req.path.startsWith('/api/auth') || req.path === '/health') {
      return next();
    }

    const status = await LicenseService.getLicenseStatus();

    if (status.isExpired) {
      // If mutation request, reject with 402 License Expired
      if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
        return res.status(402).json({
          success: false,
          isLicenseExpired: true,
          message: 'Software License Expired. Please enter a valid activation key to perform changes or record new entries.'
        });
      }
    }

    next();
  } catch (error) {
    console.error('License check error:', error);
    next();
  }
};
