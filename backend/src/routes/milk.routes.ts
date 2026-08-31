import { Router } from 'express';
import { 
  createMilkEntry, 
  bulkMilkEntry, 
  getMilkEntries, 
  updateMilkEntry, 
  deleteMilkEntry 
} from '../controllers/milk.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken, authorizeRoles('OWNER', 'ADMIN', 'STAFF'), createMilkEntry);
router.post('/bulk', authenticateToken, authorizeRoles('OWNER', 'ADMIN', 'STAFF'), bulkMilkEntry);
router.get('/', authenticateToken, getMilkEntries);
router.put('/:id', authenticateToken, authorizeRoles('OWNER', 'ADMIN'), updateMilkEntry);
router.delete('/:id', authenticateToken, authorizeRoles('OWNER', 'ADMIN'), deleteMilkEntry);

export default router;
