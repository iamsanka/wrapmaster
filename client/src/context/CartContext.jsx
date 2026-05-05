import React, { createContext, useContext, useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('wm_cart')) || [];
    } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('wm_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (menuItem, quantity, removedIngredients) => {
    const unitPrice = parseFloat(menuItem.price);
    setCartItems(prev => [...prev, {
      cartItemId: uuidv4(),
      menuItem,
      quantity,
      removedIngredients,
      unitPrice,
      itemTotal: unitPrice * quantity,
    }]);
  };

  const removeFromCart = (cartItemId) =>
    setCartItems(prev => prev.filter(i => i.cartItemId !== cartItemId));

  const updateQuantity = (cartItemId, quantity) => {
    if (quantity < 1) { removeFromCart(cartItemId); return; }
    setCartItems(prev => prev.map(i =>
      i.cartItemId === cartItemId
        ? { ...i, quantity, itemTotal: i.unitPrice * quantity }
        : i
    ));
  };

  const clearCart = () => setCartItems([]);

  const cartTotal = cartItems
    .reduce((sum, i) => sum + i.itemTotal, 0)
    .toFixed(2);

  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider value={{
      cartItems, addToCart, removeFromCart,
      updateQuantity, clearCart, cartTotal, cartCount,
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
