import React, { useState, useEffect } from 'react';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatPrice } from '../../utils/formatters';

const CustomizationModal = ({ item, onClose }) => {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const [removed, setRemoved] = useState([]);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const toggleIngredient = (ing) => {
    setRemoved(prev =>
      prev.includes(ing) ? prev.filter(i => i !== ing) : [...prev, ing]
    );
  };

  const handleAdd = () => {
    addToCart(item, quantity, removed);
    showToast(`${item.name} added to cart!`);
    onClose();
  };

  const total = (parseFloat(item.price) * quantity).toFixed(2);

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.6)',
        zIndex: 2000,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'var(--color-white)',
          borderRadius: 'var(--border-radius-lg)',
          width: '100%', maxWidth: '480px',
          maxHeight: '90vh', overflow: 'auto',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', padding: '1.25rem 1.5rem',
          borderBottom: '1px solid #f3f4f6',
        }}>
          <h3 style={{ color: 'var(--color-primary)', margin: 0 }}>
            {item.name}
          </h3>
          <button onClick={onClose} style={{
            background: 'none', border: 'none',
            fontSize: '1.5rem', cursor: 'pointer',
            color: '#9ca3af', lineHeight: 1,
          }}>✕</button>
        </div>

        {/* Body */}
        <div style={{ padding: '1.5rem' }}>
          <p style={{
            color: '#6b7280', fontWeight: 600,
            marginBottom: '1rem', fontSize: '0.9rem',
          }}>
            Customise your order — uncheck ingredients to remove them:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {(item.ingredients || []).map(ing => (
              <label key={ing} style={{
                display: 'flex', alignItems: 'center',
                gap: '10px', cursor: 'pointer',
                padding: '8px 12px',
                borderRadius: 'var(--border-radius)',
                background: removed.includes(ing)
                  ? '#fef2f2' : 'var(--color-background)',
                border: `1px solid ${removed.includes(ing) ? '#fecaca' : '#e5e7eb'}`,
                transition: 'all 0.2s',
              }}>
                <input
                  type="checkbox"
                  checked={!removed.includes(ing)}
                  onChange={() => toggleIngredient(ing)}
                  style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                />
                <span style={{
                  color: removed.includes(ing) ? '#dc2626' : 'var(--color-text)',
                  textDecoration: removed.includes(ing) ? 'line-through' : 'none',
                  fontSize: '0.9rem',
                }}>
                  {ing}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: '1.25rem 1.5rem',
          borderTop: '1px solid #f3f4f6',
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', gap: '1rem',
          flexWrap: 'wrap',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={() => setQuantity(q => Math.max(1, q - 1))}
              style={qtyBtn}
            >−</button>
            <span style={{ fontWeight: 700, fontSize: '1.1rem', minWidth: '20px', textAlign: 'center' }}>
              {quantity}
            </span>
            <button
              onClick={() => setQuantity(q => q + 1)}
              style={qtyBtn}
            >+</button>
          </div>

          <button onClick={handleAdd} style={{
            background: 'var(--color-highlight)',
            color: 'var(--color-white)',
            border: 'none', borderRadius: 'var(--border-radius)',
            padding: '10px 24px', fontWeight: 700,
            fontSize: '0.95rem', cursor: 'pointer', flex: 1,
          }}>
            Add to Cart — €{total}
          </button>
        </div>
      </div>
    </div>
  );
};

const qtyBtn = {
  width: '32px', height: '32px',
  border: '1.5px solid var(--color-primary)',
  background: 'none', borderRadius: '50%',
  cursor: 'pointer', fontWeight: 700,
  fontSize: '1.1rem', display: 'flex',
  alignItems: 'center', justifyContent: 'center',
  color: 'var(--color-primary)',
};

export default CustomizationModal;
