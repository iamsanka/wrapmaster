import { Router } from 'express';
import { authenticate, requireAdmin } from '../../middleware/auth.js';
import { getAll, update } from '../../controllers/admin/notificationsController.js';

const router = Router();
router.use(authenticate, requireAdmin);
router.get('/', getAll);
router.patch('/:id', update);
export default router;
