import React from 'react';
import { useApi } from '../../hooks/useApi';
import { publicApi } from '../../services/api';

const fallbackImages = [
  { id: 1, imageUrl: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600', altText: 'Falafel wrap' },
  { id: 2, imageUrl: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600', altText: 'Chicken wrap' },
  { id: 3, imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600', altText: 'Asian bowl' },
  { id: 4, imageUrl: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=600', altText: 'Pad Thai' },
  { id: 5, imageUrl: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=600', altText: 'Smoothie' },
  { id: 6, imageUrl: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600', altText: 'Iced tea' },
  { id: 7, imageUrl: 'https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?w=600', altText: 'BBQ wrap' },
  { id: 8, imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600', altText: 'Fresh food' },
];

const GallerySection = () => {
  const { data } = useApi(publicApi.getGallery);
  const images = (data && data.length > 0) ? data : fallbackImages;

  return (
    <section id="gallery" style={{
      padding: '5rem 2rem',
      background: 'var(--color-background)',
    }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <p style={{
          color: 'var(--color-secondary)', fontWeight: 700,
          textTransform: 'uppercase', letterSpacing: '2px',
          fontSize: '0.85rem', textAlign: 'center', marginBottom: '0.75rem',
        }}>
          Our Food
        </p>
        <h2 style={{
          color: 'var(--color-primary)', textAlign: 'center',
          fontSize: 'clamp(1.8rem, 3vw, 2.5rem)',
          fontWeight: 800, marginBottom: '3rem',
        }}>
          Fresh Every Day
        </h2>

        {/* 3-2-3 pattern using CSS columns */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '1rem',
        }}>
          {images.map((img, index) => {
            const rowPosition = index % 5;
            const isWideRow = rowPosition === 3 || rowPosition === 4;
            return (
              <div
                key={img.id}
                style={{
                  gridColumn: isWideRow ? 'span 1' : 'span 1',
                  aspectRatio: '1/1',
                  overflow: 'hidden',
                  borderRadius: 'var(--border-radius)',
                  boxShadow: 'var(--shadow-sm)',
                  position: 'relative',
                }}
                className="gallery-item"
              >
                <img
                  src={img.imageUrl}
                  alt={img.altText || 'Gallery image'}
                  style={{
                    width: '100%', height: '100%',
                    objectFit: 'cover',
                    transition: 'transform 0.4s ease',
                  }}
                  className="gallery-img"
                />
              </div>
            );
          })}
        </div>
      </div>
      <style>{`
        .gallery-item:hover .gallery-img { transform: scale(1.06); }
      `}</style>
    </section>
  );
};

export default GallerySection;