import { Router } from 'express';
import { createInvoice, getInvoices, getInvoiceById, deleteInvoice } from '../controllers/invoice.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth';

const router = Router();

router.post('/', authenticateToken, authorizeRoles('OWNER', 'ADMIN', 'ACCOUNTANT'), createInvoice);
router.get('/', authenticateToken, getInvoices);
router.get('/:id', authenticateToken, getInvoiceById);
router.delete('/:id', authenticateToken, authorizeRoles('OWNER', 'ADMIN'), deleteInvoice);

export default router;
