import { Router } from 'express';
import { authenticate, requireAdmin } from '../../middleware/auth.js';
import { getAll, add, update, remove } from '../../controllers/admin/galleryController.js';

const router = Router();
router.use(authenticate, requireAdmin);
router.get('/', getAll);
router.post('/', add);
router.patch('/:id', update);
router.delete('/:id', remove);
export default router;
