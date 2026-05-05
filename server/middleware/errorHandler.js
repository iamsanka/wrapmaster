import { env } from '../config/env.js';

export const errorHandler = (err, req, res, next) => {
  console.error(err);
  res.status(err.statusCode || 500).json({
    success: false,
    error: env.isProd ? 'Something went wrong' : err.message,
    ...(env.isDev && { stack: err.stack }),
  });
};

export const notFoundHandler = (req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
};
