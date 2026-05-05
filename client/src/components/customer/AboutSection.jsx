import React from 'react';

const AboutSection = () => (
  <section id="about" style={{
    padding: '5rem 2rem',
    background: 'var(--color-white)',
  }}>
    <div style={{
      maxWidth: '1100px', margin: '0 auto',
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
      gap: '4rem', alignItems: 'center',
    }}>
      <div>
        <p style={{
          color: 'var(--color-secondary)', fontWeight: 700,
          textTransform: 'uppercase', letterSpacing: '2px',
          fontSize: '0.85rem', marginBottom: '0.75rem',
        }}>
          Our Story
        </p>
        <h2 style={{
          color: 'var(--color-primary)',
          fontSize: 'clamp(1.8rem, 3vw, 2.5rem)',
          fontWeight: 800, marginBottom: '1.5rem', lineHeight: 1.2,
        }}>
          Fresh Food Made<br />With Passion
        </h2>
        <p style={{
          color: 'var(--color-text)', lineHeight: 1.8,
          marginBottom: '1rem', fontSize: '1rem',
        }}>
          At Wrap Master, we’re here to challenge the wrap game. Our wraps are made with 120g of freshly 
          grilled meat, hand-wrapped in soft, made-on-site flatbread, balanced with crisp greens and bold 
          sauces. No shortcuts. No secrets. Just food that delivers on taste, fullness, and nutrition.
          Every wrap is built with purpose:
          <br />
          👉 High protein for energy.
          <br />
          👉 Balanced ingredients for wellness.
          <br />
          👉 Fresh preparation for flavor you can trust.
          <br />
          <br />
          💥 Loaded with real protein
          <br />
          🥗 Light enough to feel good
          <br />
          🔥 Grilled and wrapped fresh, right in front of you
          <br />
          👀 See-through kitchen, no mystery meals here
          <br />

          
        </p>
        <p style={{
          color: 'var(--color-text)', lineHeight: 1.8,
          marginBottom: '2rem', fontSize: '1rem',
        }}>
          We built Wrap Master for people who want more and better.
          More flavor. More fullness. More honesty in every bite.
        </p>
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
          {[
            { number: 'Est. 2018', label: 'Serving since' },
            { number: '20+', label: 'Menu items' },
            { number: '4.9★', label: 'Customer rating' },
          ].map(stat => (
            <div key={stat.label}>
              <div style={{
                fontSize: '1.8rem', fontWeight: 800,
                color: 'var(--color-highlight)',
              }}>
                {stat.number}
              </div>
              <div style={{
                color: 'var(--color-text)', fontSize: '0.85rem',
              }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{
        borderRadius: 'var(--border-radius-lg)',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-lg)',
        aspectRatio: '4/3',
      }}>
        <img
          src="https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800"
          alt="Fresh wraps at WrapMaster"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>
    </div>
  </section>
);

export default AboutSection;