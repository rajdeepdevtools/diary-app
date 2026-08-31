import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settings.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, getSettings);
router.put('/', authenticateToken, authorizeRoles('OWNER', 'ADMIN'), updateSettings);

export default router;
