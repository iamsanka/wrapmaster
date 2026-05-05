import React from 'react';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../utils/formatters';
import useTranslation from '../../hooks/useTranslation';

const CartDrawer = ({ isOpen, onClose, onCheckout }) => {
  const { cartItems, removeFromCart, updateQuantity, cartTotal } = useCart();
  const { t } = useTranslation();

  if (!isOpen) return null;

  return (
    <>
      <div onClick={onClose} style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.5)', zIndex: 1500,
      }} />
      <div style={{
        position: 'fixed', top: 0, right: 0, bottom: 0,
        width: '100%', maxWidth: '400px',
        background: 'var(--color-white)',
        zIndex: 1501, display: 'flex', flexDirection: 'column',
        boxShadow: 'var(--shadow-lg)',
      }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', padding: '1.25rem 1.5rem',
          borderBottom: '1px solid #f3f4f6',
          background: 'var(--color-primary)',
        }}>
          <h3 style={{ color: 'var(--color-white)', margin: 0 }}>
            {t('cart_title')}
            {cartItems.length > 0 && ' (' + cartItems.length + ')'}
          </h3>
          <button onClick={onClose} style={{
            background: 'none', border: 'none',
            color: 'var(--color-white)',
            fontSize: '1.5rem', cursor: 'pointer',
          }}>{'✕'}</button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
          {cartItems.length === 0 ? (
            <div style={{
              textAlign: 'center', padding: '3rem 1rem',
              color: '#9ca3af',
            }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{'🛒'}</div>
              <p>{t('cart_empty')}</p>
            </div>
          ) : (
            cartItems.map(item => (
              <div key={item.cartItemId} style={{
                background: 'var(--color-background)',
                borderRadius: 'var(--border-radius)',
                padding: '1rem', marginBottom: '0.75rem',
              }}>
                <div style={{
                  display: 'flex', justifyContent: 'space-between',
                  marginBottom: '4px',
                }}>
                  <span style={{
                    fontWeight: 700, color: 'var(--color-primary)',
                    fontSize: '0.95rem',
                  }}>
                    {item.menuItem.name}
                  </span>
                  <button
                    onClick={() => removeFromCart(item.cartItemId)}
                    style={{
                      background: 'none', border: 'none',
                      color: '#dc2626', cursor: 'pointer',
                      fontSize: '1rem', padding: '0 4px',
                    }}
                  >{'🗑'}</button>
                </div>
                {item.removedIngredients?.length > 0 && (
                  <p style={{
                    color: '#9ca3af', fontSize: '0.8rem',
                    marginBottom: '8px',
                  }}>
                    {t('cart_without') + ': ' + item.removedIngredients.join(', ')}
                  </p>
                )}
                <div style={{
                  display: 'flex', justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                  }}>
                    <button
                      onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                      style={qtyBtn}
                    >{'−'}</button>
                    <span style={{
                      fontWeight: 700,
                      minWidth: '20px', textAlign: 'center',
                    }}>
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                      style={qtyBtn}
                    >{'+'}</button>
                  </div>
                  <span style={{
                    fontWeight: 700,
                    color: 'var(--color-highlight)',
                  }}>
                    {formatPrice(item.itemTotal)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        <div style={{
          padding: '1.25rem 1.5rem',
          borderTop: '1px solid #f3f4f6',
          background: 'var(--color-white)',
        }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            marginBottom: '1rem',
            fontSize: '1.2rem', fontWeight: 800,
          }}>
            <span>{t('cart_total')}</span>
            <span style={{ color: 'var(--color-highlight)' }}>
              {'€' + cartTotal}
            </span>
          </div>
          <button
            onClick={onCheckout}
            disabled={cartItems.length === 0}
            style={{
              width: '100%', padding: '14px',
              background: cartItems.length === 0
                ? '#e5e7eb' : 'var(--color-highlight)',
              color: cartItems.length === 0
                ? '#9ca3af' : 'var(--color-white)',
              border: 'none', borderRadius: 'var(--border-radius)',
              fontWeight: 700, fontSize: '1rem',
              cursor: cartItems.length === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            {t('cart_place_order')} {'→'}
          </button>
        </div>
      </div>
    </>
  );
};

const qtyBtn = {
  width: '28px', height: '28px',
  border: '1.5px solid #e5e7eb',
  background: 'var(--color-white)',
  borderRadius: '50%', cursor: 'pointer',
  fontWeight: 700, fontSize: '1rem',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};

export default CartDrawer;