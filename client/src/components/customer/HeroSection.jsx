import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const slides = [
  {
    image: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=1400',
    headline: 'Freshly Crafted Wraps',
    subtext: 'Made to order with the finest ingredients',
  },
  {
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1400',
    headline: 'Bold Asian Flavours',
    subtext: 'Authentic recipes brought to your table',
  },
  {
    image: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=1400',
    headline: 'Taste the Difference',
    subtext: 'Fresh ingredients, bold flavours, every time',
  },
  {
    image: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=1400',
    headline: 'Refresh and Revive',
    subtext: 'Cold drinks and smoothies made fresh daily',
  },
  {
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1400',
    headline: 'Good Food, Great Moments',
    subtext: 'Come dine with us or order for collection',
  },
];

const HeroSection = () => {
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setAnimating(false);
      setTimeout(() => {
        setCurrent(prev => (prev + 1) % slides.length);
        setAnimating(true);
      }, 300);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const goTo = (index) => {
    setAnimating(false);
    setTimeout(() => { setCurrent(index); setAnimating(true); }, 300);
  };

  const prev = () => goTo((current - 1 + slides.length) % slides.length);
  const next = () => goTo((current + 1) % slides.length);

  const slide = slides[current];

  return (
    <div style={{
      position: 'relative',
      height: 'calc(100vh - var(--navbar-height))',
      marginTop: 'var(--navbar-height)',
      overflow: 'hidden',
    }}>

      {/* Background image */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `url(${slide.image})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        transition: 'opacity 0.3s ease',
        opacity: animating ? 1 : 0,
      }} />

      {/* Dark overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'rgba(0,0,0,0.5)',
      }} />

      {/* Text content */}
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        textAlign: 'center', padding: '2rem',
        opacity: animating ? 1 : 0,
        transform: animating ? 'translateY(0)' : 'translateY(20px)',
        transition: 'all 0.4s ease',
      }}>
        <h1 style={{
          color: 'var(--color-white)',
          fontSize: 'clamp(2rem, 5vw, 3.5rem)',
          fontWeight: 800, marginBottom: '1rem',
          textShadow: '0 2px 8px rgba(0,0,0,0.5)',
        }}>
          {slide.headline}
        </h1>
        <p style={{
          color: 'var(--color-secondary)',
          fontSize: 'clamp(1rem, 2.5vw, 1.3rem)',
          fontWeight: 500,
          textShadow: '0 1px 4px rgba(0,0,0,0.5)',
        }}>
          {slide.subtext}
        </p>
      </div>

      {/* Prev / Next arrows */}
      <button onClick={prev} style={arrowBtn('left')}>&#8249;</button>
      <button onClick={next} style={arrowBtn('right')}>&#8250;</button>

      {/* Dot indicators */}
      <div style={{
        position: 'absolute', bottom: '80px',
        left: '50%', transform: 'translateX(-50%)',
        display: 'flex', gap: '8px',
      }}>
        {slides.map((_, i) => (
          <button key={i} onClick={() => goTo(i)} style={{
            width: i === current ? '24px' : '10px',
            height: '10px',
            borderRadius: '5px',
            background: i === current
              ? 'var(--color-secondary)'
              : 'rgba(255,255,255,0.5)',
            border: 'none', cursor: 'pointer',
            transition: 'all 0.3s ease', padding: 0,
          }} />
        ))}
      </div>

      {/* Fixed View Menu button at bottom */}
      <div style={{
        position: 'absolute', bottom: '24px',
        left: '50%', transform: 'translateX(-50%)',
      }}>
        <Link to="/menu" style={{
          background: 'var(--color-highlight)',
          color: 'var(--color-white)',
          padding: '14px 36px',
          borderRadius: '50px',
          textDecoration: 'none',
          fontWeight: 700, fontSize: '1rem',
          boxShadow: '0 4px 16px rgba(232,108,58,0.5)',
          letterSpacing: '0.5px',
          display: 'inline-block',
        }}>
          View Our Menu →
        </Link>
      </div>
    </div>
  );
};

const arrowBtn = (side) => ({
  position: 'absolute',
  top: '50%', transform: 'translateY(-50%)',
  [side]: '20px',
  background: 'rgba(0,0,0,0.4)',
  border: 'none', color: '#fff',
  fontSize: '2.5rem', cursor: 'pointer',
  width: '50px', height: '50px',
  borderRadius: '50%',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  transition: 'background 0.2s',
});

export default HeroSection;
