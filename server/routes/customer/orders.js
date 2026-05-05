import { Router } from 'express';
import { createOrder, getOrderByReference } from '../../controllers/customer/orderController.js';
import { validate, orderRules } from '../../middleware/validate.js';

const router = Router();
router.post('/', validate(orderRules), createOrder);
router.get('/:reference', getOrderByReference);
export default router;
