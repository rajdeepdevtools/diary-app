import { Router } from 'express';
import { createInvoice, getInvoices, getInvoiceById } from '../controllers/invoice.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken, authorizeRoles('OWNER', 'ADMIN', 'ACCOUNTANT'), createInvoice);
router.get('/', authenticateToken, getInvoices);
router.get('/:id', authenticateToken, getInvoiceById);

export default router;
