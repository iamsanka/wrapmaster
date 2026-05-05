import { eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { menuCategories, menuItems } from '../../db/schema.js';
import { successResponse, errorResponse } from '../../utils/apiResponse.js';

const slugify = (s) =>
  s.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

export const getAllCategories = async (req, res) => {
  try {
    return successResponse(res, await db.select().from(menuCategories));
  } catch { return errorResponse(res, 'Server error', 500); }
};

export const createCategory = async (req, res) => {
  try {
    const { name, description, displayOrder } = req.body;
    const [cat] = await db.insert(menuCategories)
      .values({ name, slug: slugify(name), description, displayOrder: displayOrder || 0 })
      .returning();
    return successResponse(res, cat, 201);
  } catch (err) {
    if (err.message?.includes('unique')) return errorResponse(res, 'Category already exists', 409);
    return errorResponse(res, 'Server error', 500);
  }
};

export const updateCategory = async (req, res) => {
  try {
    const { name, description, displayOrder, isActive } = req.body;
    const updates = { updatedAt: new Date() };
    if (name !== undefined) { updates.name = name; updates.slug = slugify(name); }
    if (description !== undefined) updates.description = description;
    if (displayOrder !== undefined) updates.displayOrder = displayOrder;
    if (isActive !== undefined) updates.isActive = isActive;
    const [cat] = await db.update(menuCategories).set(updates)
      .where(eq(menuCategories.id, parseInt(req.params.id))).returning();
    if (!cat) return errorResponse(res, 'Not found', 404);
    return successResponse(res, cat);
  } catch { return errorResponse(res, 'Server error', 500); }
};

export const getAllItems = async (req, res) => {
  try {
    return successResponse(res, await db.select().from(menuItems));
  } catch { return errorResponse(res, 'Server error', 500); }
};

export const createItem = async (req, res) => {
  try {
    const { categoryId, name, description, price, imageUrl,
      ingredients, allergens, isAvailable, isFeatured, displayOrder } = req.body;
    const [item] = await db.insert(menuItems).values({
      categoryId: parseInt(categoryId), name, description,
      price: String(price), imageUrl,
      ingredients: ingredients || [],
      allergens: allergens || [],
      isAvailable: isAvailable !== false,
      isFeatured: isFeatured || false,
      displayOrder: displayOrder || 0,
    }).returning();
    return successResponse(res, item, 201);
  } catch { return errorResponse(res, 'Server error', 500); }
};

export const updateItem = async (req, res) => {
  try {
    const updates = { ...req.body, updatedAt: new Date() };
    if (updates.price) updates.price = String(updates.price);
    if (updates.categoryId) updates.categoryId = parseInt(updates.categoryId);
    const [item] = await db.update(menuItems).set(updates)
      .where(eq(menuItems.id, parseInt(req.params.id))).returning();
    if (!item) return errorResponse(res, 'Not found', 404);
    return successResponse(res, item);
  } catch { return errorResponse(res, 'Server error', 500); }
};

export const deleteItem = async (req, res) => {
  try {
    const [item] = await db.update(menuItems)
      .set({ isAvailable: false, updatedAt: new Date() })
      .where(eq(menuItems.id, parseInt(req.params.id))).returning();
    if (!item) return errorResponse(res, 'Not found', 404);
    return successResponse(res, { message: 'Item removed from menu' });
  } catch { return errorResponse(res, 'Server error', 500); }
};
