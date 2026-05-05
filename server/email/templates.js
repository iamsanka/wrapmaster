export const orderConfirmationCustomer = (order, items) => ({
  subject: `Order Confirmed — ${order.orderReference}`,
  html: `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <div style="background:#1a1a2e;padding:24px;text-align:center">
        <h1 style="color:#c8a96e;margin:0">WrapMaster</h1>
      </div>
      <div style="background:#fff;padding:32px;border:1px solid #e5e7eb">
        <h2 style="color:#1a1a2e">Order Confirmed!</h2>
        <p>Your order reference:</p>
        <p style="font-size:28px;font-weight:bold;color:#e86c3a">${order.orderReference}</p>
        <hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0">
        ${items.map(i => `
          <div style="padding:8px 0;border-bottom:1px solid #f3f4f6">
            <strong>${i.menuItemName}</strong> x${i.quantity} — €${i.itemTotal}
            ${i.removedIngredients?.length ? `<br><small style="color:#9ca3af">Without: ${i.removedIngredients.join(', ')}</small>` : ''}
          </div>`).join('')}
        <p style="text-align:right;font-weight:bold;margin-top:16px">Total: €${order.totalAmount}</p>
        <p><strong>Payment:</strong> ${order.paymentMethod === 'counter' ? 'Pay at Counter' : 'Paid by Card'}</p>
        <p style="color:#6b7280;margin-top:24px">We will email you when your order is ready.</p>
      </div>
    </div>`,
});

export const orderNotificationRestaurant = (order, items) => ({
  subject: `New Order — ${order.orderReference} — ${order.paymentMethod === 'counter' ? 'PAY AT COUNTER' : 'PAID BY CARD'}`,
  html: `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <div style="background:#1a1a2e;padding:24px">
        <h1 style="color:#c8a96e;margin:0">New Order</h1>
        <p style="color:#fff;margin:4px 0 0">${order.orderReference}</p>
      </div>
      <div style="background:#fff;padding:32px;border:1px solid #e5e7eb">
        <p><strong>Name:</strong> ${order.customerName}</p>
        <p><strong>Email:</strong> ${order.customerEmail}</p>
        ${order.customerPhone ? `<p><strong>Phone:</strong> ${order.customerPhone}</p>` : ''}
        <p><strong>Payment:</strong> <strong style="color:${order.paymentMethod === 'card' ? '#16a34a' : '#d97706'}">${order.paymentMethod === 'counter' ? 'PAY AT COUNTER' : 'PAID BY CARD'}</strong></p>
        <hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0">
        ${items.map(i => `
          <div style="padding:12px;background:#f9fafb;border-radius:6px;margin-bottom:8px">
            <strong>${i.menuItemName}</strong> x${i.quantity} — €${i.itemTotal}
            ${i.removedIngredients?.length ? `<br><span style="color:#dc2626">Remove: ${i.removedIngredients.join(', ')}</span>` : ''}
          </div>`).join('')}
        <p style="font-size:18px;font-weight:bold;text-align:right">Total: €${order.totalAmount}</p>
        ${order.specialInstructions ? `<p><strong>Special instructions:</strong> ${order.specialInstructions}</p>` : ''}
      </div>
    </div>`,
});

export const orderCompletedCustomer = (order) => ({
  subject: `Your order ${order.orderReference} is ready!`,
  html: `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
      <div style="background:#16a34a;padding:24px;text-align:center">
        <h1 style="color:#fff;margin:0">Your Order is Ready!</h1>
      </div>
      <div style="background:#fff;padding:32px;text-align:center;border:1px solid #e5e7eb">
        <p style="font-size:48px">✅</p>
        <h2>${order.orderReference}</h2>
        <p style="color:#6b7280;font-size:18px">Please collect at the counter.</p>
        <p style="color:#6b7280">Thank you for choosing WrapMaster!</p>
      </div>
    </div>`,
});
