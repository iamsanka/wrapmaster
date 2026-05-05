import { Router } from 'express';
import { getCategories, getItems } from '../../controllers/customer/menuController.js';

const router = Router();
router.get('/categories', getCategories);
router.get('/items', getItems);
export default router;
