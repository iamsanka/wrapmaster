import { Router } from 'express';
import { login, getMe } from '../../controllers/admin/authController.js';
import { authenticate } from '../../middleware/auth.js';
import { validate, loginRules } from '../../middleware/validate.js';

const router = Router();
router.post('/login', validate(loginRules), login);
router.get('/me', authenticate, getMe);
export default router;
