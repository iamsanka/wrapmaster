import { Router } from 'express';
import { authenticate, requireAdmin } from '../../middleware/auth.js';
import { validate, menuItemRules } from '../../middleware/validate.js';
import { getAllCategories, createCategory, updateCategory,
  getAllItems, createItem, updateItem, deleteItem } from '../../controllers/admin/menuController.js';

const router = Router();
router.use(authenticate, requireAdmin);
router.get('/categories', getAllCategories);
router.post('/categories', createCategory);
router.patch('/categories/:id', updateCategory);
router.get('/items', getAllItems);
router.post('/items', validate(menuItemRules), createItem);
router.patch('/items/:id', updateItem);
router.delete('/items/:id', deleteItem);
export default router;
