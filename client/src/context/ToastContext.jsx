import React, { createContext, useContext, useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = uuidv4();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  const bgColor = (type) => {
    if (type === 'error') return '#dc2626';
    if (type === 'info') return '#1a1a2e';
    return '#16a34a';
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div style={{
        position: 'fixed', bottom: '24px', right: '24px',
        zIndex: 9999, display: 'flex', flexDirection: 'column', gap: '8px',
      }}>
        {toasts.map(t => (
          <div key={t.id} style={{
            background: bgColor(t.type),
            color: '#fff',
            padding: '12px 20px',
            borderRadius: '8px',
            fontWeight: 500,
            minWidth: '220px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
          }}>
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
