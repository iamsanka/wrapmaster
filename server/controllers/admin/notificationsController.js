import { eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { notificationPanels } from '../../db/schema.js';
import { successResponse, errorResponse } from '../../utils/apiResponse.js';

export const getAll = async (req, res) => {
  try {
    return successResponse(res, await db.select().from(notificationPanels));
  } catch { return errorResponse(res, 'Server error', 500); }
};

export const update = async (req, res) => {
  try {
    const { title, content, isActive } = req.body;
    const [p] = await db.update(notificationPanels)
      .set({ title, content, isActive, updatedAt: new Date() })
      .where(eq(notificationPanels.id, parseInt(req.params.id))).returning();
    if (!p) return errorResponse(res, 'Not found', 404);
    return successResponse(res, p);
  } catch { return errorResponse(res, 'Server error', 500); }
};
