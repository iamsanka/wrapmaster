import { Router } from 'express';
import { getNotifications, getOpeningHours, getGallery } from '../../controllers/customer/publicController.js';

const router = Router();
router.get('/notifications', getNotifications);
router.get('/opening-hours', getOpeningHours);
router.get('/gallery', getGallery);
export default router;
