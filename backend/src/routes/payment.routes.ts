import { Router } from 'express';
import { createPayment, getPayments } from '../controllers/payment.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken, authorizeRoles('OWNER', 'ADMIN', 'ACCOUNTANT'), createPayment);
router.get('/', authenticateToken, getPayments);

export default router;
