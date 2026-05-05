import React from 'react';
import { useCart } from '../../context/CartContext';

const CartIcon = ({ onClick }) => {
  const { cartCount } = useCart();

  return (
    <button
      onClick={onClick}
      style={{
        position: 'fixed',
        top: 'calc(var(--navbar-height) + 16px)',
        right: '20px',
        width: '52px', height: '52px',
        borderRadius: '50%',
        background: 'var(--color-primary)',
        border: 'none', cursor: 'pointer',
        display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontSize: '1.4rem',
        boxShadow: 'var(--shadow-md)',
        zIndex: 999,
        transition: 'transform 0.2s',
      }}
      onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
      onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
    >
      🛒
      {cartCount > 0 && (
        <span style={{
          position: 'absolute', top: '-4px', right: '-4px',
          background: 'var(--color-highlight)',
          color: 'var(--color-white)',
          borderRadius: '50%', width: '22px', height: '22px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '0.7rem', fontWeight: 800,
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
        }}>
          {cartCount > 99 ? '99+' : cartCount}
        </span>
      )}
    </button>
  );
};

export default CartIcon;
