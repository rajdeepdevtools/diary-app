import { Router } from 'express';
import { authenticateToken, authorizeRoles } from '../middleware/auth';
import { AuditLog } from '../models/AuditLog';

const router = Router();

router.get('/', authenticateToken, authorizeRoles('OWNER', 'ADMIN'), async (req, res, next) => {
  try {
    const logs = await AuditLog.find()
      .populate('user', 'username role')
      .sort({ timestamp: -1 })
      .limit(100);
    res.status(200).json({ success: true, data: logs });
  } catch (error) {
    next(error);
  }
});

export default router;
