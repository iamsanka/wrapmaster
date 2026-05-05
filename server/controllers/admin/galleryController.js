import { eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { galleryImages } from '../../db/schema.js';
import { successResponse, errorResponse } from '../../utils/apiResponse.js';

export const getAll = async (req, res) => {
  try {
    return successResponse(res, await db.select().from(galleryImages));
  } catch { return errorResponse(res, 'Server error', 500); }
};

export const add = async (req, res) => {
  try {
    const { imageUrl, altText, displayOrder } = req.body;
    const [img] = await db.insert(galleryImages)
      .values({ imageUrl, altText, displayOrder: displayOrder || 0 }).returning();
    return successResponse(res, img, 201);
  } catch { return errorResponse(res, 'Server error', 500); }
};

export const update = async (req, res) => {
  try {
    const [img] = await db.update(galleryImages).set(req.body)
      .where(eq(galleryImages.id, parseInt(req.params.id))).returning();
    if (!img) return errorResponse(res, 'Not found', 404);
    return successResponse(res, img);
  } catch { return errorResponse(res, 'Server error', 500); }
};

export const remove = async (req, res) => {
  try {
    await db.delete(galleryImages)
      .where(eq(galleryImages.id, parseInt(req.params.id)));
    return successResponse(res, { message: 'Deleted' });
  } catch { return errorResponse(res, 'Server error', 500); }
};
