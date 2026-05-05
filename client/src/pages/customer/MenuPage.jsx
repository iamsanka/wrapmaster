import React, { useState } from 'react';
import { useApi } from '../../hooks/useApi';
import { menuApi } from '../../services/api';
import Navbar from '../../components/shared/Navbar';
import MenuItemCard from '../../components/customer/MenuItemCard';
import CustomizationModal from '../../components/customer/CustomizationModal';
import CartIcon from '../../components/customer/CartIcon';
import CartDrawer from '../../components/customer/CartDrawer';
import CheckoutModal from '../../components/customer/CheckoutModal';

const MenuPage = () => {
  const { data: categories, loading } = useApi(menuApi.getCategories);
  const [selectedItem, setSelectedItem] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(null);

  const scrollToCategory = (slug) => {
    setActiveTab(slug);
    document.getElementById(`cat-${slug}`)?.scrollIntoView({
      behavior: 'smooth', block: 'start',
    });
  };

  return (
    <>
      <Navbar />

      {/* Category tab bar */}
      <div style={{
        position: 'sticky',
        top: 'var(--navbar-height)',
        background: 'var(--color-white)',
        borderBottom: '1px solid #e5e7eb',
        zIndex: 100, padding: '0 2rem',
        display: 'flex', gap: '0', overflowX: 'auto',
      }}>
        {(categories || []).map(cat => (
          <button
            key={cat.slug}
            onClick={() => scrollToCategory(cat.slug)}
            style={{
              padding: '1rem 1.5rem',
              border: 'none', background: 'none',
              cursor: 'pointer', fontWeight: 600,
              fontSize: '0.95rem', whiteSpace: 'nowrap',
              color: activeTab === cat.slug
                ? 'var(--color-highlight)'
                : 'var(--color-text)',
              borderBottom: activeTab === cat.slug
                ? '3px solid var(--color-highlight)'
                : '3px solid transparent',
              transition: 'all 0.2s',
            }}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Menu content */}
      <main style={{
        maxWidth: '1200px', margin: '0 auto',
        padding: '2rem 2rem 4rem',
      }}>
        {loading && (
          <div style={{
            textAlign: 'center', padding: '4rem',
            color: '#9ca3af',
          }}>
            Loading menu...
          </div>
        )}

        {(categories || []).map(cat => (
          <section
            key={cat.id}
            id={`cat-${cat.slug}`}
            style={{
              marginBottom: '3rem',
              scrollMarginTop: 'calc(var(--navbar-height) + 60px)',
            }}
          >
            <h2 style={{
              color: 'var(--color-primary)',
              fontSize: '1.6rem', fontWeight: 800,
              marginBottom: '0.25rem',
            }}>
              {cat.name}
            </h2>
            {cat.description && (
              <p style={{
                color: '#6b7280', marginBottom: '1.5rem',
                fontSize: '0.95rem',
              }}>
                {cat.description}
              </p>
            )}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '1.5rem',
            }}>
              {cat.items.map(item => (
                <MenuItemCard
                  key={item.id}
                  item={item}
                  onAddToCart={() => setSelectedItem(item)}
                />
              ))}
            </div>
          </section>
        ))}
      </main>

      <CartIcon onClick={() => setCartOpen(true)} />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => { setCartOpen(false); setCheckoutOpen(true); }}
      />

      {selectedItem && (
        <CustomizationModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
        />
      )}

      {checkoutOpen && (
        <CheckoutModal onClose={() => setCheckoutOpen(false)} />
      )}
    </>
  );
};

export default MenuPage;