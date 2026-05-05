import React from 'react';
import useTranslation from '../../hooks/useTranslation';

const AboutSection = () => {
  const { t } = useTranslation();

  return (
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
            {t('about_tag')}
          </p>
          <h2 style={{
            color: 'var(--color-primary)',
            fontSize: 'clamp(1.8rem, 3vw, 2.5rem)',
            fontWeight: 800, marginBottom: '1.5rem', lineHeight: 1.2,
          }}>
            {t('about_title')}
          </h2>
          <p style={{
            color: 'var(--color-text)', lineHeight: 1.8,
            marginBottom: '1rem', fontSize: '1rem',
          }}>
            {t('about_p1')}
          </p>
          <p style={{
            color: 'var(--color-text)', lineHeight: 1.8,
            marginBottom: '2rem', fontSize: '1rem',
          }}>
            {t('about_p2')}
          </p>
          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            {[
              { num: t('about_stat1_num'), label: t('about_stat1_label') },
              { num: t('about_stat2_num'), label: t('about_stat2_label') },
              { num: t('about_stat3_num'), label: t('about_stat3_label') },
            ].map(stat => (
              <div key={stat.label}>
                <div style={{
                  fontSize: '1.8rem', fontWeight: 800,
                  color: 'var(--color-highlight)',
                }}>
                  {stat.num}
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
};

export default AboutSection;