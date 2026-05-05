import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const scrollTo = (id) => {
    setMenuOpen(false);
    if (window.location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinks = [
    { label: 'Home', id: 'home' },
    { label: 'About Us', id: 'about' },
    { label: 'Menu', id: null, path: '/menu' },
    { label: 'Gallery', id: 'gallery' },
    { label: 'Contact Us', id: 'contact' },
  ];

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0,
      height: 'var(--navbar-height)',
      background: 'var(--color-primary)',
      display: 'flex', alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 2rem',
      zIndex: 1000,
      boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
    }}>

      {/* Logo */}
      <Link to="/" style={{
        color: 'var(--color-secondary)',
        fontWeight: 800, fontSize: '1.4rem',
        textDecoration: 'none', letterSpacing: '1px',
      }}>
        🌯 WrapMaster
      </Link>

      {/* Desktop nav links */}
      <div style={{
        display: 'flex', gap: '2rem', alignItems: 'center',
      }} className="desktop-nav">
        {navLinks.map(link => (
          link.path
            ? <Link key={link.label} to={link.path} style={linkStyle}>{link.label}</Link>
            : <button key={link.label} onClick={() => scrollTo(link.id)} style={btnLinkStyle}>
                {link.label}
              </button>
        ))}
      </div>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {isAuthenticated ? (
          <>
            <Link to="/admin/orders" style={outlineBtn}>Admin Panel</Link>
            <button onClick={logout} style={outlineBtn}>Logout</button>
          </>
        ) : (
          <Link to="/admin/login" style={outlineBtn}>Staff Login</Link>
        )}

        {/* Hamburger */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          style={{
            display: 'none', background: 'none',
            border: 'none', cursor: 'pointer',
            color: 'var(--color-secondary)', fontSize: '1.5rem',
          }}
          className="hamburger"
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{
          position: 'absolute', top: 'var(--navbar-height)',
          left: 0, right: 0,
          background: 'var(--color-primary)',
          padding: '1rem 2rem',
          display: 'flex', flexDirection: 'column', gap: '1rem',
          borderTop: '1px solid rgba(200,169,110,0.3)',
        }}>
          {navLinks.map(link => (
            link.path
              ? <Link key={link.label} to={link.path}
                  onClick={() => setMenuOpen(false)} style={mobileLinkStyle}>
                  {link.label}
                </Link>
              : <button key={link.label} onClick={() => scrollTo(link.id)}
                  style={mobileLinkStyle}>
                  {link.label}
                </button>
          ))}
          {isAuthenticated
            ? <Link to="/admin/orders" onClick={() => setMenuOpen(false)} style={mobileLinkStyle}>Admin Panel</Link>
            : <Link to="/admin/login" onClick={() => setMenuOpen(false)} style={mobileLinkStyle}>Staff Login</Link>
          }
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .hamburger { display: block !important; }
        }
      `}</style>
    </nav>
  );
};

const linkStyle = {
  color: 'var(--color-white)', textDecoration: 'none',
  fontSize: '0.95rem', fontWeight: 500,
  transition: 'color 0.2s',
};

const btnLinkStyle = {
  ...linkStyle, background: 'none', border: 'none',
  cursor: 'pointer', padding: 0,
};

const outlineBtn = {
  color: 'var(--color-secondary)',
  border: '1.5px solid var(--color-secondary)',
  background: 'none', borderRadius: '6px',
  padding: '6px 16px', cursor: 'pointer',
  textDecoration: 'none', fontSize: '0.9rem',
  fontWeight: 600,
};

const mobileLinkStyle = {
  color: 'var(--color-white)', textDecoration: 'none',
  fontSize: '1rem', fontWeight: 500,
  background: 'none', border: 'none',
  cursor: 'pointer', textAlign: 'left', padding: '4px 0',
};

export default Navbar;
