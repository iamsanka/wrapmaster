import { body, validationResult } from 'express-validator';
import { errorResponse } from '../utils/apiResponse.js';

export const validate = (rules) => async (req, res, next) => {
  await Promise.all(rules.map(rule => rule.run(req)));
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return errorResponse(res, 'Validation failed', 422,
      result.array().map(e => ({ field: e.path, message: e.msg }))
    );
  }
  next();
};

export const loginRules = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password required'),
];

export const orderRules = [
  body('customerName').trim().notEmpty().withMessage('Name is required'),
  body('customerEmail').isEmail().withMessage('Valid email required'),
  body('items').isArray({ min: 1 }).withMessage('At least one item required'),
];

export const menuItemRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('price').isFloat({ min: 0.01 }).withMessage('Valid price required'),
  body('categoryId').isInt({ min: 1 }).withMessage('Valid category required'),
];
