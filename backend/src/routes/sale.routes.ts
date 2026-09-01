import { Router } from 'express';
import { createSale, getSales, getSaleById, deleteSale } from '../controllers/sale.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.use(authenticateToken);

router.post('/', createSale);
router.get('/', getSales);
router.get('/:id', getSaleById);
router.delete('/:id', deleteSale);

export default router;
