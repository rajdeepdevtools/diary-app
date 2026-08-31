import { Router } from 'express';
import { getDailyReport, getProfitLossReport } from '../controllers/report.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/daily', authenticateToken, getDailyReport);
router.get('/profit-loss', authenticateToken, getProfitLossReport);

export default router;
