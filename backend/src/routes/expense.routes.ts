import { Router } from 'express';
import { createExpense, getExpenses } from '../controllers/expense.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken, authorizeRoles('OWNER', 'ADMIN', 'ACCOUNTANT'), createExpense);
router.get('/', authenticateToken, getExpenses);

export default router;
