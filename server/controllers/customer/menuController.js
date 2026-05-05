import { eq, and } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { menuCategories, menuItems } from '../../db/schema.js';
import { successResponse, errorResponse } from '../../utils/apiResponse.js';

export const getCategories = async (req, res) => {
  try {
    const cats = await db.select().from(menuCategories)
      .where(eq(menuCategories.isActive, true));
    const items = await db.select().from(menuItems)
      .where(eq(menuItems.isAvailable, true));
    const result = cats.map(cat => ({
      ...cat,
      items: items
        .filter(i => i.categoryId === cat.id)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    })).sort((a, b) => a.displayOrder - b.displayOrder);
    return successResponse(res, result);
  } catch { return errorResponse(res, 'Server error', 500); }
};

export const getItems = async (req, res) => {
  try {
    const { category } = req.query;
    if (category) {
      const [cat] = await db.select().from(menuCategories)
        .where(eq(menuCategories.slug, category));
      if (!cat) return successResponse(res, []);
      const items = await db.select().from(menuItems)
        .where(and(eq(menuItems.categoryId, cat.id), eq(menuItems.isAvailable, true)));
      return successResponse(res, items);
    }
    const items = await db.select().from(menuItems)
      .where(eq(menuItems.isAvailable, true));
    return successResponse(res, items);
  } catch { return errorResponse(res, 'Server error', 500); }
};
