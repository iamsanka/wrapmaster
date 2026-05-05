import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { errorResponse } from '../utils/apiResponse.js';

export const authenticate = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return errorResponse(res, 'Authentication required', 401);
  }
  const token = header.split(' ')[1];
  try {
    req.user = jwt.verify(token, env.jwtSecret);
    next();
  } catch {
    return errorResponse(res, 'Authentication required', 401);
  }
};

export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return errorResponse(res, 'Admin access required', 403);
  }
  next();
};

export const requireStaff = (req, res, next) => {
  if (!['admin','staff','manager'].includes(req.user?.role)) {
    return errorResponse(res, 'Staff access required', 403);
  }
  next();
};
