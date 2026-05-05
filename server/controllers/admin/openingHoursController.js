import { eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { openingHours, specialOpeningHours } from '../../db/schema.js';
import { successResponse, errorResponse } from '../../utils/apiResponse.js';

export const getAll = async (req, res) => {
  try {
    const regular = await db.select().from(openingHours);
    const special = await db.select().from(specialOpeningHours);
    return successResponse(res, { regular, special });
  } catch { return errorResponse(res, 'Server error', 500); }
};

export const updateRegular = async (req, res) => {
  try {
    for (const day of req.body.days) {
      await db.update(openingHours)
        .set({ openTime: day.openTime, closeTime: day.closeTime,
          isClosed: day.isClosed, updatedAt: new Date() })
        .where(eq(openingHours.dayOfWeek, day.dayOfWeek));
    }
    return successResponse(res, await db.select().from(openingHours));
  } catch { return errorResponse(res, 'Server error', 500); }
};

export const addSpecial = async (req, res) => {
  try {
    const { specialDate, label, openTime, closeTime, isClosed } = req.body;
    const [row] = await db.insert(specialOpeningHours)
      .values({ specialDate, label, openTime, closeTime, isClosed }).returning();
    return successResponse(res, row, 201);
  } catch { return errorResponse(res, 'Server error', 500); }
};

export const deleteSpecial = async (req, res) => {
  try {
    await db.delete(specialOpeningHours)
      .where(eq(specialOpeningHours.id, parseInt(req.params.id)));
    return successResponse(res, { message: 'Deleted' });
  } catch { return errorResponse(res, 'Server error', 500); }
};
