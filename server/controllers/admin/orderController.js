import { eq, and, gte, sql, desc } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { orders, orderItems } from '../../db/schema.js';
import { successResponse, errorResponse } from '../../utils/apiResponse.js';
import { sendEmail } from '../../email/mailer.js';
import { orderCompletedCustomer } from '../../email/templates.js';
import { io } from '../../index.js';
import { getSessionStart } from '../../utils/sessionState.js';

export const getAllOrders = async (req, res) => {
  try {
    const { status } = req.query;
    const all = status
      ? await db.select().from(orders).where(eq(orders.status, status))
      : await db.select().from(orders);
    const withItems = await Promise.all(all.map(async o => ({
      ...o,
      items: await db.select().from(orderItems).where(eq(orderItems.orderId, o.id)),
    })));
    return successResponse(res, withItems);
  } catch { return errorResponse(res, 'Server error', 500); }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['received','preparing','completed','cancelled'];
    if (!validStatuses.includes(status)) {
      return errorResponse(res, 'Invalid status', 400);
    }

    const [existing] = await db.select().from(orders)
      .where(eq(orders.id, parseInt(req.params.id)));
    if (!existing) return errorResponse(res, 'Order not found', 404);

    const updates = { status, updatedAt: new Date() };

    if (status === 'preparing') {
      updates.acceptedAt = new Date();
    }

    if (status === 'completed') {
      const completedAt = new Date();
      updates.completedAt = completedAt;
      const receivedAt = new Date(existing.createdAt);
      const diffSeconds = Math.round((completedAt - receivedAt) / 1000);
      updates.completionTimeSeconds = diffSeconds;
    }

    const [order] = await db.update(orders).set(updates)
      .where(eq(orders.id, parseInt(req.params.id))).returning();

    const items = await db.select().from(orderItems)
      .where(eq(orderItems.orderId, order.id));
    const full = { ...order, items };

    io.to('admin_room').emit('order_updated', full);

    if (status === 'completed') {
      sendEmail({ to: order.customerEmail, ...orderCompletedCustomer(order) });
    }

    return successResponse(res, full);
  } catch { return errorResponse(res, 'Server error', 500); }
};

export const markCollected = async (req, res) => {
  try {
    const [order] = await db.update(orders)
      .set({
        status: 'collected',
        collectedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(orders.id, parseInt(req.params.id)))
      .returning();

    if (!order) return errorResponse(res, 'Order not found', 404);

    const items = await db.select().from(orderItems)
      .where(eq(orderItems.orderId, order.id));
    const full = { ...order, items };

    io.to('admin_room').emit('order_updated', full);

    return successResponse(res, full);
  } catch { return errorResponse(res, 'Server error', 500); }
};

export const getDailyStats = async (req, res) => {
  try {
    const todayStart = getSessionStart();

    const todaysOrders = await db.select().from(orders)
      .where(gte(orders.createdAt, todayStart));

    const total = todaysOrders.length;

    const completedOrders = todaysOrders.filter(
      o => o.completionTimeSeconds !== null && o.completionTimeSeconds !== undefined
    );

    const avgSeconds = completedOrders.length > 0
      ? Math.round(
          completedOrders.reduce((sum, o) => sum + o.completionTimeSeconds, 0)
          / completedOrders.length
        )
      : null;

    const avgFormatted = avgSeconds !== null
      ? avgSeconds < 60
        ? `${avgSeconds}s`
        : `${Math.floor(avgSeconds / 60)}m ${avgSeconds % 60}s`
      : null;

    const byStatus = {
      received:  todaysOrders.filter(o => o.status === 'received').length,
      preparing: todaysOrders.filter(o => o.status === 'preparing').length,
      completed: todaysOrders.filter(o => o.status === 'completed').length,
      collected: todaysOrders.filter(o => o.status === 'collected').length,
      cancelled: todaysOrders.filter(o => o.status === 'cancelled').length,
    };

    const revenue = todaysOrders
      .filter(o => !['cancelled'].includes(o.status))
      .reduce((sum, o) => sum + parseFloat(o.totalAmount), 0)
      .toFixed(2);

    return successResponse(res, {
      total,
      avgCompletionTime: avgFormatted,
      avgCompletionSeconds: avgSeconds,
      byStatus,
      revenue,
    });
  } catch { return errorResponse(res, 'Server error', 500); }
};