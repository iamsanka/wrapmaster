import { eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { orders, orderItems, menuItems } from '../../db/schema.js';
import { successResponse, errorResponse } from '../../utils/apiResponse.js';
import { generateOrderReference } from '../../utils/orderRef.js';
import { sendEmail } from '../../email/mailer.js';
import { orderConfirmationCustomer, orderNotificationRestaurant } from '../../email/templates.js';
import { io } from '../../index.js';

export const createOrder = async (req, res) => {
  try {
    const { customerName, customerEmail, customerPhone,
      specialInstructions, paymentMethod, stripePaymentId, items } = req.body;

    const allDbItems = await db.select().from(menuItems);
    const itemMap = Object.fromEntries(allDbItems.map(i => [i.id, i]));

    let total = 0;
    const validated = [];
    for (const item of items) {
      const found = itemMap[parseInt(item.menuItemId)];
      if (!found || !found.isAvailable) {
        return errorResponse(res, `Item not available`, 400);
      }
      const qty = parseInt(item.quantity) || 1;
      const price = parseFloat(found.price);
      const lineTotal = price * qty;
      total += lineTotal;
      validated.push({
        menuItemId: found.id,
        menuItemName: found.name,
        quantity: qty,
        unitPrice: String(price),
        removedIngredients: item.removedIngredients || [],
        itemTotal: String(lineTotal.toFixed(2)),
      });
    }

    const ref = generateOrderReference();
    const [order] = await db.insert(orders).values({
      orderReference: ref,
      customerName, customerEmail, customerPhone,
      specialInstructions, paymentMethod,
      paymentStatus: paymentMethod === 'card' ? 'paid' : 'pending',
      stripePaymentId: stripePaymentId || null,
      totalAmount: String(total.toFixed(2)),
      status: 'received',
    }).returning();

    const inserted = await db.insert(orderItems)
      .values(validated.map(v => ({ ...v, orderId: order.id })))
      .returning();

    io.to('admin_room').emit('new_order', { ...order, items: inserted });

    sendEmail({ to: customerEmail, ...orderConfirmationCustomer(order, inserted) });
    sendEmail({ to: process.env.RESTAURANT_EMAIL, ...orderNotificationRestaurant(order, inserted) });

    return successResponse(res, { orderReference: ref, orderId: order.id }, 201);
  } catch (err) {
    console.error(err);
    return errorResponse(res, 'Server error', 500);
  }
};

export const getOrderByReference = async (req, res) => {
  try {
    const [order] = await db.select().from(orders)
      .where(eq(orders.orderReference, req.params.reference));
    if (!order) return errorResponse(res, 'Order not found', 404);
    const items = await db.select().from(orderItems)
      .where(eq(orderItems.orderId, order.id));
    return successResponse(res, { ...order, items });
  } catch { return errorResponse(res, 'Server error', 500); }
};
