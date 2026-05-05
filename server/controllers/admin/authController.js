import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { staffAccounts } from '../../db/schema.js';
import { env } from '../../config/env.js';
import { successResponse, errorResponse } from '../../utils/apiResponse.js';

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const [staff] = await db.select().from(staffAccounts).where(eq(staffAccounts.email, email));
    if (!staff || !staff.isActive) return errorResponse(res, 'Invalid credentials', 401);
    const valid = await bcrypt.compare(password, staff.passwordHash);
    if (!valid) return errorResponse(res, 'Invalid credentials', 401);
    await db.update(staffAccounts)
      .set({ lastLoginAt: new Date() })
      .where(eq(staffAccounts.id, staff.id));
    const token = jwt.sign(
      { id: staff.id, email: staff.email, name: staff.name, role: staff.role },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn }
    );
    return successResponse(res, {
      token,
      user: { id: staff.id, name: staff.name, email: staff.email, role: staff.role },
    });
  } catch { return errorResponse(res, 'Server error', 500); }
};

export const getMe = async (req, res) => {
  try {
    const [staff] = await db.select({
      id: staffAccounts.id,
      name: staffAccounts.name,
      email: staffAccounts.email,
      role: staffAccounts.role,
    }).from(staffAccounts).where(eq(staffAccounts.id, req.user.id));
    if (!staff) return errorResponse(res, 'Not found', 404);
    return successResponse(res, staff);
  } catch { return errorResponse(res, 'Server error', 500); }
};
