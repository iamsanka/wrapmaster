import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import useTranslation from '../../hooks/useTranslation';

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated, logout } = useAuth();
  const { t, language, switchLanguage } = useTranslation();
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
    { label: t('nav_home'),    id: 'home' },
    { label: t('nav_about'),   id: 'about' },
    { label: t('nav_menu'),    id: null, path: '/menu' },
    { label: t('nav_gallery'), id: 'gallery' },
    { label: t('nav_contact'), id: 'contact' },
  ];

  const LanguageToggle = ({ mobile = false }) => (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      background: 'rgba(255,255,255,0.1)',
      borderRadius: '20px',
      padding: '2px',
      gap: '2px',
      marginLeft: mobile ? 0 : '0.5rem',
    }}>
      {['en', 'fi'].map(lang => (
        <button
          key={lang}
          onClick={() => switchLanguage(lang)}
          style={{
            background: language === lang
              ? 'var(--color-secondary)'
              : 'transparent',
            border: 'none',
            borderRadius: '18px',
            padding: '4px 10px',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '0.75rem',
            color: language === lang
              ? 'var(--color-primary)'
              : 'rgba(255,255,255,0.65)',
            transition: 'all 0.2s',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
          }}
        >
          {lang}
        </button>
      ))}
    </div>
  );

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
        flexShrink: 0,
      }}>
        {'🌯'} RestaurantName
      </Link>

      {/* Desktop nav links */}
      <div style={{
        display: 'flex', gap: '2rem', alignItems: 'center',
      }} className="desktop-nav">
        {navLinks.map(link => (
          link.path
            ? <Link key={link.label} to={link.path} style={linkStyle}>
                {link.label}
              </Link>
            : <button key={link.label} onClick={() => scrollTo(link.id)}
                style={btnLinkStyle}>
                {link.label}
              </button>
        ))}
      </div>

      {/* Right side */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '0.75rem',
        flexShrink: 0,
      }}>
        <LanguageToggle />

        {isAuthenticated ? (
          <>
            <Link to="/admin/orders" style={outlineBtn}>
              {t('nav_admin')}
            </Link>
            <button onClick={logout} style={outlineBtn}>
              {t('nav_logout')}
            </button>
          </>
        ) : (
          <Link to="/admin/login" style={outlineBtn}>
            {t('nav_login')}
          </Link>
        )}

        {/* Hamburger */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="hamburger"
          style={{
            display: 'none',
            background: 'none', border: 'none',
            cursor: 'pointer',
            color: 'var(--color-secondary)',
            fontSize: '1.5rem',
          }}
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{
          position: 'absolute',
          top: 'var(--navbar-height)',
          left: 0, right: 0,
          background: 'var(--color-primary)',
          padding: '1rem 2rem',
          display: 'flex', flexDirection: 'column', gap: '1rem',
          borderTop: '1px solid rgba(200,169,110,0.3)',
        }}>
          {navLinks.map(link => (
            link.path
              ? <Link key={link.label} to={link.path}
                  onClick={() => setMenuOpen(false)}
                  style={mobileLinkStyle}>
                  {link.label}
                </Link>
              : <button key={link.label}
                  onClick={() => scrollTo(link.id)}
                  style={mobileLinkStyle}>
                  {link.label}
                </button>
          ))}
          {isAuthenticated
            ? <Link to="/admin/orders"
                onClick={() => setMenuOpen(false)}
                style={mobileLinkStyle}>
                {t('nav_admin')}
              </Link>
            : <Link to="/admin/login"
                onClick={() => setMenuOpen(false)}
                style={mobileLinkStyle}>
                {t('nav_login')}
              </Link>
          }
          <div style={{ paddingTop: '0.5rem' }}>
            <LanguageToggle mobile />
          </div>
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
  color: 'var(--color-white)',
  textDecoration: 'none',
  fontSize: '0.95rem',
  fontWeight: 500,
  transition: 'color 0.2s',
};

const btnLinkStyle = {
  ...linkStyle,
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: 0,
};

const outlineBtn = {
  color: 'var(--color-secondary)',
  border: '1.5px solid var(--color-secondary)',
  background: 'none',
  borderRadius: '6px',
  padding: '6px 16px',
  cursor: 'pointer',
  textDecoration: 'none',
  fontSize: '0.9rem',
  fontWeight: 600,
};

const mobileLinkStyle = {
  color: 'var(--color-white)',
  textDecoration: 'none',
  fontSize: '1rem',
  fontWeight: 500,
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  textAlign: 'left',
  padding: '4px 0',
};

export default Navbar;