import { Router } from 'express';
import { authenticate, requireAdmin } from '../../middleware/auth.js';
import { getAll, updateRegular, addSpecial, deleteSpecial } from '../../controllers/admin/openingHoursController.js';

const router = Router();
router.use(authenticate, requireAdmin);
router.get('/', getAll);
router.put('/regular', updateRegular);
router.post('/special', addSpecial);
router.delete('/special/:id', deleteSpecial);
export default router;
