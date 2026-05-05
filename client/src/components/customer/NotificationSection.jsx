import React from 'react';
import { useApi } from '../../hooks/useApi';
import { publicApi } from '../../services/api';

const NotificationSection = () => {
  const { data, loading } = useApi(publicApi.getNotifications);

  const panels = data || [];
  const left = panels.find(p => p.panelKey === 'left');
  const right = panels.find(p => p.panelKey === 'right');

  return (
    <section id="notifications" style={{
      background: 'var(--color-background)',
      padding: '4rem 2rem',
    }}>
      <div style={{
        maxWidth: '1100px', margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '2rem',
      }}>
        {loading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : (
          [left, right].filter(Boolean).map((panel) => (
            <div key={panel.id} style={{
              background: 'var(--color-white)',
              borderRadius: 'var(--border-radius-lg)',
              padding: '2rem',
              borderLeft: '4px solid var(--color-secondary)',
              boxShadow: 'var(--shadow-md)',
            }}>
              <h3 style={{
                color: 'var(--color-primary)',
                marginBottom: '1rem', fontSize: '1.2rem',
              }}>
                {panel.title}
              </h3>
              <p style={{ color: 'var(--color-text)', lineHeight: 1.7 }}>
                {panel.content}
              </p>
            </div>
          ))
        )}
      </div>
    </section>
  );
};

const SkeletonCard = () => (
  <div style={{
    background: 'var(--color-white)',
    borderRadius: 'var(--border-radius-lg)',
    padding: '2rem',
    borderLeft: '4px solid #e5e7eb',
    boxShadow: 'var(--shadow-sm)',
  }}>
    <div style={{
      height: '20px', width: '60%',
      background: '#e5e7eb', borderRadius: '4px',
      marginBottom: '1rem', animation: 'pulse 1.5s infinite',
    }} />
    <div style={{
      height: '14px', width: '100%',
      background: '#f3f4f6', borderRadius: '4px',
      marginBottom: '8px', animation: 'pulse 1.5s infinite',
    }} />
    <div style={{
      height: '14px', width: '80%',
      background: '#f3f4f6', borderRadius: '4px',
      animation: 'pulse 1.5s infinite',
    }} />
    <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
  </div>
);

export default NotificationSection;