import { Router } from 'express';
import { authenticate, requireStaff } from '../../middleware/auth.js';
import {
  getDaySummary,
  closeDay,
  getAllReports,
  getReportByDate,
} from '../../controllers/admin/dailyReportController.js';

const router = Router();
router.use(authenticate, requireStaff);
router.get('/summary', getDaySummary);
router.post('/close', closeDay);
router.get('/history', getAllReports);
router.get('/history/:date', getReportByDate);
export default router;