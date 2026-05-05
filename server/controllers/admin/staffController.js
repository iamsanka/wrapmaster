import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { db } from '../../db/index.js';
import { staffAccounts } from '../../db/schema.js';
import { successResponse, errorResponse } from '../../utils/apiResponse.js';

export const getAll = async (req, res) => {
  try {
    const staff = await db.select({
      id: staffAccounts.id, name: staffAccounts.name,
      email: staffAccounts.email, role: staffAccounts.role,
      isActive: staffAccounts.isActive, lastLoginAt: staffAccounts.lastLoginAt,
      createdAt: staffAccounts.createdAt,
    }).from(staffAccounts);
    return successResponse(res, staff);
  } catch { return errorResponse(res, 'Server error', 500); }
};

export const create = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const hash = await bcrypt.hash(password, 12);
    const [s] = await db.insert(staffAccounts)
      .values({ name, email, passwordHash: hash, role: role || 'staff' })
      .returning();
    const { passwordHash: _, ...safe } = s;
    return successResponse(res, safe, 201);
  } catch (err) {
    if (err.message?.includes('unique')) return errorResponse(res, 'Email already exists', 409);
    return errorResponse(res, 'Server error', 500);
  }
};

export const update = async (req, res) => {
  try {
    const { name, role, isActive } = req.body;
    if (parseInt(req.params.id) === req.user.id && role !== undefined) {
      return errorResponse(res, 'Cannot change your own role', 400);
    }
    const [s] = await db.update(staffAccounts)
      .set({ name, role, isActive, updatedAt: new Date() })
      .where(eq(staffAccounts.id, parseInt(req.params.id))).returning();
    if (!s) return errorResponse(res, 'Not found', 404);
    const { passwordHash: _, ...safe } = s;
    return successResponse(res, safe);
  } catch { return errorResponse(res, 'Server error', 500); }
};
