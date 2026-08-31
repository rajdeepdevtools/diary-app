import { Router } from 'express';
import { 
  getDashboardSummary, 
  getDashboardTrends,
  getRecentTransactions,
  getOutstandingCustomers,
  getExpenseAnalytics,
  getDashboardInsights
} from '../controllers/dashboard.controller';
import { authenticateToken } from '../middleware/auth';

const router = Router();

router.get('/summary', authenticateToken, getDashboardSummary);
router.get('/trends', authenticateToken, getDashboardTrends);
router.get('/recent-transactions', authenticateToken, getRecentTransactions);
router.get('/outstanding-customers', authenticateToken, getOutstandingCustomers);
router.get('/expense-analytics', authenticateToken, getExpenseAnalytics);
router.get('/insights', authenticateToken, getDashboardInsights);

export default router;
