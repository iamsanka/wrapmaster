import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/admin/auth.js';
import adminMenuRoutes from './routes/admin/menu.js';
import adminOrderRoutes from './routes/admin/orders.js';
import adminStaffRoutes from './routes/admin/staff.js';
import adminNotificationsRoutes from './routes/admin/notifications.js';
import adminOpeningHoursRoutes from './routes/admin/openingHours.js';
import adminGalleryRoutes from './routes/admin/gallery.js';
import adminDailyReportsRoutes from './routes/admin/dailyReports.js';
import customerMenuRoutes from './routes/customer/menu.js';
import customerOrderRoutes from './routes/customer/orders.js';
import customerPaymentRoutes from './routes/customer/payments.js';
import customerPublicRoutes from './routes/customer/public.js';

const app = express();
const httpServer = http.createServer(app);

export const io = new Server(httpServer, {
  cors: { origin: env.clientUrl, methods: ['GET', 'POST'] },
});

app.use(helmet());

app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { success: false, error: 'Too many requests.' },
}));

app.use(cors({ origin: env.clientUrl, credentials: true }));

app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));

if (env.isDev) {
  app.use((req, _res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
  });
}

app.get('/api/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok', time: new Date().toISOString() } });
});

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/admin/menu', adminMenuRoutes);
app.use('/api/admin/orders', adminOrderRoutes);
app.use('/api/admin/staff', adminStaffRoutes);
app.use('/api/admin/notifications', adminNotificationsRoutes);
app.use('/api/admin/opening-hours', adminOpeningHoursRoutes);
app.use('/api/admin/gallery', adminGalleryRoutes);
app.use('/api/admin/reports', adminDailyReportsRoutes);
app.use('/api/menu', customerMenuRoutes);
app.use('/api/orders', customerOrderRoutes);
app.use('/api/payments', customerPaymentRoutes);
app.use('/api/public', customerPublicRoutes);

io.on('connection', (socket) => {
  if (env.isDev) console.log('Socket connected:', socket.id);
  socket.on('join_admin', () => socket.join('admin_room'));
  socket.on('disconnect', () => {
    if (env.isDev) console.log('Socket disconnected:', socket.id);
  });
});

app.use(notFoundHandler);
app.use(errorHandler);

httpServer.listen(env.port, () => {
  console.log(`Server running at http://localhost:${env.port}`);
});
