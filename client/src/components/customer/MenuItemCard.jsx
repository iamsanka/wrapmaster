import React from 'react';
import { formatPrice } from '../../utils/formatters';
import useTranslation from '../../hooks/useTranslation';

const MenuItemCard = ({ item, onAddToCart }) => {
  const { t } = useTranslation();

  return (
    <div
      style={{
        background: 'var(--color-white)',
        borderRadius: 'var(--border-radius-lg)',
        boxShadow: 'var(--shadow-sm)',
        overflow: 'hidden',
        display: 'flex', flexDirection: 'column',
        transition: 'box-shadow 0.2s',
      }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; }}
    >
      <div style={{ aspectRatio: '16/9', overflow: 'hidden' }}>
        <img
          src={item.imageUrl || 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600'}
          alt={item.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>
      <div style={{
        padding: '1.25rem', display: 'flex',
        flexDirection: 'column', flex: 1,
      }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'flex-start', marginBottom: '0.5rem',
        }}>
          <h3 style={{
            color: 'var(--color-primary)', fontWeight: 700,
            fontSize: '1rem', margin: 0, flex: 1,
          }}>
            {item.name}
          </h3>
          <span style={{
            color: 'var(--color-highlight)', fontWeight: 800,
            fontSize: '1.1rem', marginLeft: '0.5rem',
          }}>
            {formatPrice(item.price)}
          </span>
        </div>
        <p style={{
          color: '#6b7280', fontSize: '0.875rem',
          lineHeight: 1.5, marginBottom: '0.75rem',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>
          {item.description}
        </p>
        <div style={{
          display: 'flex', flexWrap: 'wrap',
          gap: '4px', marginBottom: '1rem', flex: 1,
        }}>
          {(item.ingredients || []).slice(0, 4).map(ing => (
            <span key={ing} style={{
              background: 'var(--color-background)',
              color: 'var(--color-text)', fontSize: '0.75rem',
              padding: '2px 8px', borderRadius: '20px',
              border: '1px solid #e5e7eb',
            }}>
              {ing}
            </span>
          ))}
          {(item.ingredients || []).length > 4 && (
            <span style={{
              background: 'var(--color-background)',
              color: '#9ca3af', fontSize: '0.75rem',
              padding: '2px 8px', borderRadius: '20px',
              border: '1px solid #e5e7eb',
            }}>
              {'+' + ((item.ingredients || []).length - 4) + ' more'}
            </span>
          )}
        </div>
        <button
          onClick={() => onAddToCart(item)}
          style={{
            background: 'var(--color-highlight)',
            color: 'var(--color-white)',
            border: 'none', borderRadius: 'var(--border-radius)',
            padding: '10px', fontWeight: 700,
            fontSize: '0.9rem', cursor: 'pointer',
            width: '100%', transition: 'opacity 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.opacity = '0.85'; }}
          onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
        >
          {t('menu_add_cart')}
        </button>
      </div>
    </div>
  );
};

export default MenuItemCard;