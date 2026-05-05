import { Router } from 'express';
import { authenticate, requireAdmin } from '../../middleware/auth.js';
import { getAll, create, update } from '../../controllers/admin/staffController.js';

const router = Router();
router.use(authenticate, requireAdmin);
router.get('/', getAll);
router.post('/', create);
router.patch('/:id', update);
export default router;
