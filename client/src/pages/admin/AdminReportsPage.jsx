import React, { useState } from 'react';
import AdminLayout from '../../components/shared/AdminLayout';
import { useApi } from '../../hooks/useApi';
import { adminReportsApi } from '../../services/api';
import { formatDate } from '../../utils/formatters';

const secondsToDisplay = (secs) => {
  if (!secs) return '—';
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
};

const AdminReportsPage = () => {
  const { data: reports, loading } = useApi(adminReportsApi.getHistory);
  const [selected, setSelected] = useState(null);

  const totalAllTime = reports
    ? reports.reduce((sum, r) => sum + parseFloat(r.totalRevenue), 0).toFixed(2)
    : '0.00';

  return (
    <AdminLayout>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{
          color: 'var(--color-primary)', fontWeight: 800, margin: 0,
        }}>
          Daily Reports
        </h1>
        <p style={{ color: '#6b7280', margin: '4px 0 0' }}>
          End of day summaries — one report per trading day
        </p>
      </div>

      {reports && reports.length > 0 && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '1rem', marginBottom: '2rem',
        }}>
          {[
            {
              label: 'Total Days Recorded',
              value: reports.length,
              icon: '📅',
              color: '#3b82f6',
            },
            {
              label: 'All Time Revenue',
              value: `€${totalAllTime}`,
              icon: '💶',
              color: '#16a34a',
            },
            {
              label: 'Total Orders All Time',
              value: reports.reduce((sum, r) => sum + r.totalOrders, 0),
              icon: '📋',
              color: '#8b5cf6',
            },
            {
              label: 'Avg Daily Revenue',
              value: `€${(parseFloat(totalAllTime) / reports.length).toFixed(2)}`,
              icon: '📈',
              color: '#f59e0b',
            },
          ].map(card => (
            <div key={card.label} style={{
              background: 'var(--color-white)',
              borderRadius: 'var(--border-radius-lg)',
              padding: '1.25rem',
              boxShadow: 'var(--shadow-sm)',
              borderTop: `3px solid ${card.color}`,
              textAlign: 'center',
            }}>
              <div style={{ fontSize: '1.5rem', marginBottom: '6px' }}>
                {card.icon}
              </div>
              <div style={{
                fontWeight: 800, fontSize: '1.3rem',
                color: card.color, marginBottom: '4px',
              }}>
                {card.value}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#9ca3af' }}>
                {card.label}
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{
        background: 'var(--color-white)',
        borderRadius: 'var(--border-radius-lg)',
        boxShadow: 'var(--shadow-sm)',
        overflow: 'hidden',
      }}>
        <div style={{ padding: '1.25rem 1.5rem',
          borderBottom: '1px solid #f3f4f6' }}>
          <h2 style={{ color: 'var(--color-primary)', margin: 0, fontSize: '1.1rem' }}>
            Report History
          </h2>
        </div>

        {loading && (
          <div style={{
            textAlign: 'center', padding: '3rem',
            color: '#9ca3af',
          }}>
            Loading reports...
          </div>
        )}

        {!loading && (!reports || reports.length === 0) && (
          <div style={{
            textAlign: 'center', padding: '3rem',
            color: '#9ca3af',
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
            <p>No reports yet. Use End of Day to generate your first report.</p>
          </div>
        )}

        {(reports || []).map((report, index) => (
          <div
            key={report.id}
            onClick={() => setSelected(selected?.id === report.id ? null : report)}
            style={{
              padding: '1rem 1.5rem',
              borderBottom: index < reports.length - 1
                ? '1px solid #f3f4f6' : 'none',
              cursor: 'pointer',
              background: selected?.id === report.id
                ? 'var(--color-background)' : 'transparent',
              transition: 'background 0.15s',
            }}
            onMouseEnter={e => {
              if (selected?.id !== report.id)
                e.currentTarget.style.background = '#fafafa';
            }}
            onMouseLeave={e => {
              if (selected?.id !== report.id)
                e.currentTarget.style.background = 'transparent';
            }}
          >
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem',
            }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '1rem',
              }}>
                <div style={{
                  width: '44px', height: '44px',
                  background: 'var(--color-primary)',
                  borderRadius: 'var(--border-radius)',
                  display: 'flex', alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--color-secondary)',
                  fontWeight: 800, fontSize: '0.8rem',
                  flexShrink: 0,
                }}>
                  {new Date(report.reportDate + 'T12:00:00')
                    .toLocaleDateString('en-IE', { day: '2-digit', month: 'short' })}
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
                    {new Date(report.reportDate + 'T12:00:00')
                      .toLocaleDateString('en-IE', {
                        weekday: 'long', day: 'numeric',
                        month: 'long', year: 'numeric',
                      })}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#9ca3af' }}>
                    {report.totalOrders} orders ·{' '}
                    {report.cardOrders} card ·{' '}
                    {report.counterOrders} counter
                    {report.cancelledOrders > 0 && (
                      <span style={{ color: '#dc2626' }}>
                        {' '}· {report.cancelledOrders} cancelled
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{
                  fontWeight: 800, fontSize: '1.2rem',
                  color: '#16a34a',
                }}>
                  €{report.totalRevenue}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#9ca3af' }}>
                  total revenue
                </div>
              </div>
            </div>

            {selected?.id === report.id && (
              <div style={{ marginTop: '1.25rem' }}>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                  gap: '0.75rem', marginBottom: '1rem',
                }}>
                  {[
                    {
                      label: 'Card Revenue',
                      value: `€${report.cardRevenue}`,
                      sub: `${report.cardOrders} orders`,
                      color: '#3b82f6',
                    },
                    {
                      label: 'Counter Revenue',
                      value: `€${report.counterRevenue}`,
                      sub: `${report.counterOrders} orders`,
                      color: '#f59e0b',
                    },
                    {
                      label: 'Avg Completion',
                      value: secondsToDisplay(report.avgCompletionSeconds),
                      sub: 'per order',
                      color: '#8b5cf6',
                    },
                    {
                      label: 'Cancelled',
                      value: report.cancelledOrders,
                      sub: 'orders',
                      color: '#dc2626',
                    },
                  ].map(stat => (
                    <div key={stat.label} style={{
                      background: 'var(--color-white)',
                      borderRadius: 'var(--border-radius)',
                      padding: '0.75rem 1rem',
                      boxShadow: 'var(--shadow-sm)',
                      borderLeft: `3px solid ${stat.color}`,
                    }}>
                      <div style={{
                        fontWeight: 800, fontSize: '1.1rem',
                        color: stat.color,
                      }}>
                        {stat.value}
                      </div>
                      <div style={{
                        fontSize: '0.8rem', color: 'var(--color-primary)',
                        fontWeight: 600,
                      }}>
                        {stat.label}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                        {stat.sub}
                      </div>
                    </div>
                  ))}
                </div>

                {report.notes && (
                  <div style={{
                    background: '#fffbeb',
                    border: '1px solid #fde68a',
                    borderRadius: 'var(--border-radius)',
                    padding: '10px 14px',
                    fontSize: '0.85rem', color: '#92400e',
                  }}>
                    📝 <strong>Notes:</strong> {report.notes}
                  </div>
                )}

                <div style={{
                  marginTop: '0.75rem',
                  fontSize: '0.75rem', color: '#9ca3af',
                  textAlign: 'right',
                }}>
                  Closed at {report.closedAt
                    ? new Date(report.closedAt).toLocaleTimeString('en-IE', {
                        hour: '2-digit', minute: '2-digit',
                      })
                    : '—'}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </AdminLayout>
  );
};

export default AdminReportsPage;