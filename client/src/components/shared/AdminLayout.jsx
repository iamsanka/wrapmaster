import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { path: '/admin/orders', icon: '📋', label: 'Orders' },
  { path: '/admin/menu', icon: '🍽', label: 'Menu' },
  { path: '/admin/notifications', icon: '📢', label: 'Notifications' },
  { path: '/admin/opening-hours', icon: '🕐', label: 'Opening Hours' },
  { path: '/admin/staff', icon: '👥', label: 'Staff' },
  { path: '/admin/gallery', icon: '🖼', label: 'Gallery' },
  { path: '/admin/reports', icon: '📊', label: 'Reports' },
];

const AdminLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const Sidebar = ({ mobile = false }) => (
    <div style={{
      width: mobile ? '100%' : '240px',
      background: 'var(--color-primary)',
      display: 'flex', flexDirection: 'column',
      minHeight: mobile ? 'auto' : '100vh',
      flexShrink: 0,
    }}>
      <div style={{
        padding: '1.5rem',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
      }}>
        <div style={{
          color: 'var(--color-secondary)',
          fontWeight: 800, fontSize: '1.2rem',
        }}>
          🌯 WrapMaster
        </div>
        <div style={{
          color: 'rgba(255,255,255,0.6)',
          fontSize: '0.8rem', marginTop: '4px',
        }}>
          Admin Panel
        </div>
      </div>

      <nav style={{ flex: 1, padding: '1rem 0' }}>
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={() => setSidebarOpen(false)}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center',
              gap: '12px', padding: '12px 1.5rem',
              color: isActive ? 'var(--color-secondary)' : 'rgba(255,255,255,0.75)',
              textDecoration: 'none',
              background: isActive ? 'rgba(200,169,110,0.15)' : 'transparent',
              borderLeft: isActive ? '3px solid var(--color-secondary)' : '3px solid transparent',
              fontSize: '0.95rem', fontWeight: isActive ? 600 : 400,
              transition: 'all 0.2s',
            })}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div style={{
        padding: '1rem 1.5rem',
        borderTop: '1px solid rgba(255,255,255,0.1)',
      }}>
        <div style={{
          color: 'rgba(255,255,255,0.7)',
          fontSize: '0.85rem', marginBottom: '0.75rem',
        }}>
          <div style={{ fontWeight: 600 }}>{user?.name}</div>
          <div style={{
            fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)',
          }}>
            {user?.role}
          </div>
        </div>
        <button
          onClick={handleLogout}
          style={{
            width: '100%', padding: '8px',
            background: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: 'var(--border-radius)',
            color: 'rgba(255,255,255,0.75)',
            cursor: 'pointer', fontSize: '0.85rem',
          }}
        >
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Desktop sidebar */}
      <div className="admin-sidebar-desktop">
        <Sidebar />
      </div>

      {/* Mobile top bar */}
      <div className="admin-mobile-bar" style={{
        display: 'none', position: 'fixed',
        top: 0, left: 0, right: 0, zIndex: 200,
        background: 'var(--color-primary)',
        padding: '0 1rem', height: '56px',
        alignItems: 'center', justifyContent: 'space-between',
      }}>
        <span style={{ color: 'var(--color-secondary)', fontWeight: 800 }}>
          🌯 WrapMaster
        </span>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          style={{
            background: 'none', border: 'none',
            color: 'var(--color-white)', fontSize: '1.5rem', cursor: 'pointer',
          }}
        >
          {sidebarOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="admin-mobile-menu" style={{
          position: 'fixed', top: '56px', left: 0, right: 0,
          zIndex: 199, display: 'none',
        }}>
          <Sidebar mobile />
        </div>
      )}

      {/* Main content */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        background: '#f8fafc', minWidth: 0,
      }}>
        <main style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
          {children}
        </main>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .admin-sidebar-desktop { display: none !important; }
          .admin-mobile-bar { display: flex !important; }
          .admin-mobile-menu { display: block !important; }
          main { padding-top: calc(56px + 1rem) !important; }
        }
      `}</style>
    </div>
  );
};

export default AdminLayout;
