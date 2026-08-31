import { Router } from 'express';
import { 
  getCustomers, 
  getCustomerById, 
  createCustomer, 
  updateCustomer, 
  deleteCustomer, 
  getDeletedCustomers, 
  restoreCustomer,
  getCustomerLedger
} from '../controllers/customer.controller';
import { authenticateToken, authorizeRoles } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, getCustomers);
router.get('/trash', authenticateToken, authorizeRoles('OWNER', 'ADMIN'), getDeletedCustomers);
router.get('/:id', authenticateToken, getCustomerById);
router.post('/', authenticateToken, authorizeRoles('OWNER', 'ADMIN', 'STAFF'), createCustomer);
router.put('/:id', authenticateToken, authorizeRoles('OWNER', 'ADMIN'), updateCustomer);
router.delete('/:id', authenticateToken, authorizeRoles('OWNER', 'ADMIN'), deleteCustomer);
router.post('/:id/restore', authenticateToken, authorizeRoles('OWNER', 'ADMIN'), restoreCustomer);
router.get('/:id/ledger', authenticateToken, getCustomerLedger);

export default router;
