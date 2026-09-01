import { Router } from 'express';
import { getLicenseStatus, activateLicense, generateLicenseKey } from '../controllers/license.controller';

const router = Router();

// Public / Client endpoints
router.get('/status', getLicenseStatus);
router.post('/activate', activateLicense);

// Developer / Admin generation endpoint
router.post('/generate', generateLicenseKey);

export default router;
