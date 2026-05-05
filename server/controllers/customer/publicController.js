import { eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { notificationPanels, openingHours, specialOpeningHours, galleryImages } from '../../db/schema.js';
import { successResponse, errorResponse } from '../../utils/apiResponse.js';

export const getNotifications = async (req, res) => {
  try {
    const panels = await db.select().from(notificationPanels)
      .where(eq(notificationPanels.isActive, true));
    return successResponse(res, panels);
  } catch { return errorResponse(res, 'Server error', 500); }
};

export const getOpeningHours = async (req, res) => {
  try {
    const regular = await db.select().from(openingHours);
    const today = new Date().toISOString().split('T')[0];
    const special = (await db.select().from(specialOpeningHours))
      .filter(s => s.specialDate >= today);
    return successResponse(res, { regular, special });
  } catch { return errorResponse(res, 'Server error', 500); }
};

export const getGallery = async (req, res) => {
  try {
    const images = await db.select().from(galleryImages)
      .where(eq(galleryImages.isActive, true));
    return successResponse(res, images);
  } catch { return errorResponse(res, 'Server error', 500); }
};
