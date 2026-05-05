import { Router } from 'express';
import { authenticate, requireStaff } from '../../middleware/auth.js';
import {
  getAllOrders,
  updateOrderStatus,
  markCollected,
  getDailyStats,
} from '../../controllers/admin/orderController.js';

const router = Router();
router.use(authenticate, requireStaff);
router.get('/', getAllOrders);
router.get('/stats/daily', getDailyStats);
router.patch('/:id/status', updateOrderStatus);
router.patch('/:id/collected', markCollected);
export default router;
