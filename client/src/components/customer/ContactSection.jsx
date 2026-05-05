import React, { useState } from 'react';
import { useApi } from '../../hooks/useApi';
import { publicApi } from '../../services/api';
import { dayNames } from '../../utils/formatters';

const PhoneContact = ({ number, display }) => {
  const [showOptions, setShowOptions] = useState(false);
  const clean = number.replace(/\s/g, '');

  return (
    <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
      <button
        onClick={() => setShowOptions(!showOptions)}
        style={{
          display: 'flex',
          gap: '1rem',
          alignItems: 'flex-start',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: 0,
          width: '100%',
          textAlign: 'left',
          transition: 'opacity 0.2s',
        }}
        onMouseEnter={e => { e.currentTarget.style.opacity = '0.75'; }}
        onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
      >
        <span style={{ fontSize: '1.2rem' }}>{'📞'}</span>
        <span style={{
          color: 'rgba(255,255,255,0.85)',
          lineHeight: 1.6,
          borderBottom: '1px dashed rgba(255,255,255,0.3)',
        }}>
          {display}
        </span>
      </button>

      {showOptions && (
        <React.Fragment>
          <div
            onClick={() => setShowOptions(false)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 999,
            }}
          />
          <div style={{
            position: 'absolute',
            top: '100%',
            left: '0',
            marginTop: '8px',
            zIndex: 1000,
            background: 'var(--color-white)',
            borderRadius: 'var(--border-radius-lg)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
            overflow: 'hidden',
            minWidth: '220px',
          }}>
            <a
              href={'tel:' + clean}
              onClick={() => setShowOptions(false)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '14px 18px',
                textDecoration: 'none',
                borderBottom: '1px solid #f3f4f6',
                transition: 'background 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = '#f9fafb'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
            >
              <span style={{
                width: '36px',
                height: '36px',
                background: '#f0fdf4',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.1rem',
                flexShrink: 0,
              }}>
                {'📞'}
              </span>
              <div>
                <div style={{
                  fontWeight: 700,
                  color: 'var(--color-primary)',
                  fontSize: '0.95rem',
                }}>
                  Call
                </div>
                <div style={{ fontSize: '0.8rem', color: '#9ca3af' }}>
                  {display}
                </div>
              </div>
            </a>

            <a
              href={'https://wa.me/' + clean.replace('+', '') + '?text=' + encodeURIComponent('Hi WrapMaster! I would like to enquire about...')}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setShowOptions(false)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '14px 18px',
                textDecoration: 'none',
                transition: 'background 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = '#f9fafb'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
            >
              <span style={{
                width: '36px',
                height: '36px',
                background: '#f0fdf4',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.1rem',
                flexShrink: 0,
              }}>
                {'💬'}
              </span>
              <div>
                <div style={{
                  fontWeight: 700,
                  color: 'var(--color-primary)',
                  fontSize: '0.95rem',
                }}>
                  WhatsApp
                </div>
                <div style={{ fontSize: '0.8rem', color: '#9ca3af' }}>
                  Open in WhatsApp
                </div>
              </div>
            </a>
          </div>
        </React.Fragment>
      )}
    </div>
  );
};

const ContactSection = () => {
  const { data } = useApi(publicApi.getOpeningHours);
  const regular = data?.regular || [];
  const special = data?.special || [];
  const todayIndex = new Date().getDay();

  return (
    <section
      id="contact"
      style={{
        background: 'var(--color-primary)',
        padding: '5rem 2rem',
        color: 'var(--color-white)',
      }}
    >
      <div style={{
        maxWidth: '1100px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '4rem',
      }}>

        {/* Left column */}
        <div>
          <p style={{
            color: 'var(--color-secondary)',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '2px',
            fontSize: '0.85rem',
            marginBottom: '0.75rem',
          }}>
            Get In Touch
          </p>
          <h2 style={{
            fontSize: 'clamp(1.8rem, 3vw, 2.2rem)',
            fontWeight: 800,
            marginBottom: '2rem',
          }}>
            Find Us
          </h2>

          {/* Address */}
          <a
            href="https://www.google.com/maps/search/?api=1&query=Arkadiankatu+19c+00100+Helsinki"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              gap: '1rem',
              alignItems: 'flex-start',
              marginBottom: '1.25rem',
              textDecoration: 'none',
              cursor: 'pointer',
              transition: 'opacity 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.opacity = '0.75'; }}
            onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
          >
            <span style={{ fontSize: '1.2rem' }}>{'📍'}</span>
            <span style={{
              color: 'rgba(255,255,255,0.85)',
              lineHeight: 1.6,
              borderBottom: '1px dashed rgba(255,255,255,0.3)',
            }}>
              Arkadiankatu 19c, 00100 Helsinki
            </span>
          </a>

          {/* Email */}
          <a
            href={
              'mailto:orders@restaurantapp.eu?subject=' +
              encodeURIComponent('Enquiry - WrapMaster') +
              '&body=' +
              encodeURIComponent(
                'Hi WrapMaster,\n\nI would like to enquire about the following:\n\n[Please write your message here]\n\nThank you,\n'
              )
            }
            style={{
              display: 'flex',
              gap: '1rem',
              alignItems: 'flex-start',
              marginBottom: '1.25rem',
              textDecoration: 'none',
              cursor: 'pointer',
              transition: 'opacity 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.opacity = '0.75'; }}
            onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
          >
            <span style={{ fontSize: '1.2rem' }}>{'📧'}</span>
            <span style={{
              color: 'rgba(255,255,255,0.85)',
              lineHeight: 1.6,
              borderBottom: '1px dashed rgba(255,255,255,0.3)',
            }}>
              orders@restaurantapp.eu
            </span>
          </a>

          {/* Phone */}
          <PhoneContact
            number="+358503699361"
            display="+358 503699361"
          />

          {/* Social links */}
          <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
            {[
              {
                label: 'Instagram',
                href: 'https://instagram.com',
                icon: (
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="white"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M7 2C4.243 2 2 4.243 2 7V17C2 19.757 4.243 22 7 22H17C19.757 22 22 19.757 22 17V7C22 4.243 19.757 2 17 2H7ZM12 7C14.757 7 17 9.243 17 12C17 14.757 14.757 17 12 17C9.243 17 7 14.757 7 12C7 9.243 9.243 7 12 7ZM18 6C18.552 6 19 6.448 19 7C19 7.552 18.552 8 18 8C17.448 8 17 7.552 17 7C17 6.448 17.448 6 18 6Z"/>
                  </svg>
                )
              },
              {
                label: 'Facebook',
                href: 'https://facebook.com',
                icon: (
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="white"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M22 12.073C22 6.505 17.523 2 12 2C6.477 2 2 6.505 2 12.073C2 17.093 5.657 21.245 10.438 22V14.89H7.898V12.073H10.438V9.845C10.438 7.335 11.93 5.968 14.215 5.968C15.309 5.968 16.453 6.155 16.453 6.155V8.625H15.192C13.95 8.625 13.563 9.356 13.563 10.109V12.073H16.336L15.893 14.89H13.563V22C18.343 21.245 22 17.093 22 12.073Z"/>
                  </svg>
                )
              },
              {
                label: 'TikTok',
                href: 'https://tiktok.com',
                icon: (
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="white"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M21 8.5C18.6 8.5 16.5 6.4 16.5 4V3H13V15.2C13 16.3 12.1 17.2 11 17.2C9.9 17.2 9 16.3 9 15.2C9 14.1 9.9 13.2 11 13.2C11.3 13.2 11.6 13.3 11.9 13.4V10.3C11.6 10.2 11.3 10.2 11 10.2C7.7 10.2 5 12.9 5 16.2C5 19.5 7.7 22.2 11 22.2C14.3 22.2 17 19.5 17 16.2V9.7C18.2 10.6 19.7 11.1 21 11.1V8.5Z"/>
                  </svg>
                )
              }
            ].map(s => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                title={s.label}
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  borderRadius: '50%',
                  width: '44px',
                  height: '44px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.2rem',
                  textDecoration: 'none',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
                }}
              >
                {s.icon}
              </a>
            ))}
          </div>


        </div>

        {/* Right column — opening hours */}
        <div>
          <p style={{
            color: 'var(--color-secondary)',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '2px',
            fontSize: '0.85rem',
            marginBottom: '0.75rem',
          }}>
            When We Are Open
          </p>
          <h2 style={{
            fontSize: 'clamp(1.8rem, 3vw, 2.2rem)',
            fontWeight: 800,
            marginBottom: '2rem',
          }}>
            Opening Hours
          </h2>

          <div style={{
            background: 'rgba(255,255,255,0.07)',
            borderRadius: 'var(--border-radius-lg)',
            overflow: 'hidden',
          }}>
            {regular
              .sort((a, b) => a.dayOfWeek - b.dayOfWeek)
              .map(day => {
                const isToday = day.dayOfWeek === todayIndex;
                return (
                  <div
                    key={day.dayOfWeek}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '12px 20px',
                      background: isToday
                        ? 'rgba(200,169,110,0.2)'
                        : 'transparent',
                      borderBottom: '1px solid rgba(255,255,255,0.08)',
                    }}
                  >
                    <span style={{
                      fontWeight: isToday ? 700 : 400,
                      color: isToday
                        ? 'var(--color-secondary)'
                        : 'rgba(255,255,255,0.85)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}>
                      {dayNames[day.dayOfWeek]}
                      {isToday && (
                        <span style={{
                          fontSize: '0.72rem',
                          background: 'var(--color-secondary)',
                          color: 'var(--color-primary)',
                          padding: '1px 6px',
                          borderRadius: '20px',
                          fontWeight: 700,
                        }}>
                          Today
                        </span>
                      )}
                    </span>
                    <span style={{
                      color: day.isClosed
                        ? '#dc2626'
                        : 'rgba(255,255,255,0.85)',
                      fontWeight: isToday ? 700 : 400,
                    }}>
                      {day.isClosed
                        ? 'Closed'
                        : day.openTime + ' - ' + day.closeTime}
                    </span>
                  </div>
                );
              })}
          </div>

          {special.length > 0 && (
            <div style={{
              marginTop: '1.5rem',
              background: 'rgba(232,108,58,0.15)',
              border: '1px solid rgba(232,108,58,0.4)',
              borderRadius: 'var(--border-radius)',
              padding: '1rem 1.25rem',
            }}>
              <p style={{
                color: 'var(--color-highlight)',
                fontWeight: 700,
                marginBottom: '0.75rem',
                fontSize: '0.9rem',
              }}>
                Special Hours
              </p>
              {special.map(s => (
                <div
                  key={s.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    color: 'rgba(255,255,255,0.85)',
                    fontSize: '0.9rem',
                    marginBottom: '6px',
                  }}
                >
                  <span>
                    {s.label}
                    <span style={{
                      fontSize: '0.8rem',
                      color: 'rgba(255,255,255,0.5)',
                      marginLeft: '6px',
                    }}>
                      {'(' + s.specialDate + ')'}
                    </span>
                  </span>
                  <span style={{
                    fontWeight: 600,
                    color: s.isClosed ? '#dc2626' : 'rgba(255,255,255,0.85)',
                  }}>
                    {s.isClosed
                      ? 'Closed'
                      : s.openTime + ' - ' + s.closeTime}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </section>
  );
};

export default ContactSection;
