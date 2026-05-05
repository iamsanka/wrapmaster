import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ordersApi } from '../../services/api';
import Navbar from '../../components/shared/Navbar';
import { formatPrice, formatDateTime } from '../../utils/formatters';

const statusConfig = {
  received: { label: 'Order Received', color: '#3b82f6', icon: '📋', message: 'We have received your order and will start preparing it soon.' },
  preparing: { label: 'Being Prepared', color: '#f59e0b', icon: '👨‍🍳', message: 'Your order is being freshly prepared right now.' },
  completed: { label: 'Ready for Collection', color: '#16a34a', icon: '✅', message: 'Your order is ready! Please collect it at the counter.' },
  cancelled: { label: 'Cancelled', color: '#dc2626', icon: '❌', message: 'This order has been cancelled.' },
};

const OrderStatusPage = () => {
  const { reference } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchOrder = async () => {
    try {
      const res = await ordersApi.getByReference(reference);
      setOrder(res.data.data);
      setError(null);
    } catch {
      setError('Order not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    const interval = setInterval(() => {
      if (order?.status !== 'completed' && order?.status !== 'cancelled') {
        fetchOrder();
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [reference]);

  const config = order ? statusConfig[order.status] || statusConfig.received : null;

  return (
    <>
      <Navbar />
      <main style={{
        maxWidth: '600px', margin: '0 auto',
        padding: 'calc(var(--navbar-height) + 2rem) 2rem 4rem',
      }}>
        {loading && (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#9ca3af' }}>
            Loading order...
          </div>
        )}

        {error && (
          <div style={{ textAlign: 'center', padding: '4rem' }}>
            <p style={{ color: '#dc2626', marginBottom: '1rem' }}>{error}</p>
            <Link to="/menu" style={{ color: 'var(--color-highlight)' }}>
              Back to menu
            </Link>
          </div>
        )}

        {order && config && (
          <>
            {/* Status card */}
            <div style={{
              background: 'var(--color-white)',
              borderRadius: 'var(--border-radius-lg)',
              padding: '2rem', textAlign: 'center',
              borderTop: `6px solid ${config.color}`,
              boxShadow: 'var(--shadow-md)',
              marginBottom: '1.5rem',
            }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>
                {config.icon}
              </div>
              <h2 style={{ color: config.color, marginBottom: '0.5rem' }}>
                {config.label}
              </h2>
              <p style={{
                color: 'var(--color-primary)', fontWeight: 700,
                fontSize: '1.1rem', marginBottom: '0.5rem',
              }}>
                {order.orderReference}
              </p>
              <p style={{ color: '#6b7280' }}>{config.message}</p>
              {order.status !== 'completed' && order.status !== 'cancelled' && (
                <p style={{
                  color: '#9ca3af', fontSize: '0.8rem', marginTop: '1rem',
                }}>
                  This page refreshes automatically every 30 seconds
                </p>
              )}
            </div>

            {/* Order details */}
            <div style={{
              background: 'var(--color-white)',
              borderRadius: 'var(--border-radius-lg)',
              padding: '1.5rem', boxShadow: 'var(--shadow-sm)',
            }}>
              <h3 style={{
                color: 'var(--color-primary)', marginBottom: '1rem',
              }}>
                Order Details
              </h3>
              {(order.items || []).map(item => (
                <div key={item.id} style={{
                  padding: '8px 0',
                  borderBottom: '1px solid #f3f4f6',
                  display: 'flex', justifyContent: 'space-between',
                  gap: '1rem',
                }}>
                  <div>
                    <span style={{ fontWeight: 600 }}>
                      {item.menuItemName} x{item.quantity}
                    </span>
                    {item.removedIngredients?.length > 0 && (
                      <p style={{
                        color: '#9ca3af', fontSize: '0.8rem', margin: '2px 0 0',
                      }}>
                        Without: {item.removedIngredients.join(', ')}
                      </p>
                    )}
                  </div>
                  <span style={{ color: 'var(--color-highlight)', fontWeight: 700 }}>
                    {formatPrice(item.itemTotal)}
                  </span>
                </div>
              ))}
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                marginTop: '1rem', fontWeight: 800, fontSize: '1.1rem',
              }}>
                <span>Total</span>
                <span style={{ color: 'var(--color-highlight)' }}>
                  {formatPrice(order.totalAmount)}
                </span>
              </div>
              <div style={{
                marginTop: '1rem', padding: '0.75rem',
                background: 'var(--color-background)',
                borderRadius: 'var(--border-radius)',
                fontSize: '0.85rem', color: '#6b7280',
              }}>
                <p><strong>Payment:</strong> {order.paymentMethod === 'counter' ? 'Pay at Counter' : 'Paid by Card'}</p>
                <p><strong>Ordered:</strong> {formatDateTime(order.createdAt)}</p>
              </div>
            </div>

            <div style={{ textAlign: 'center', marginTop: '2rem' }}>
              <Link to="/menu" style={{
                color: 'var(--color-highlight)', fontWeight: 600,
              }}>
                ← Order something else
              </Link>
            </div>
          </>
        )}
      </main>
    </>
  );
};

export default OrderStatusPage;