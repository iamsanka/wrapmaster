import React, { useState, useEffect, useCallback, useRef } from 'react';
import AdminLayout from '../../components/shared/AdminLayout';
import { adminOrdersApi, adminReportsApi } from '../../services/api';
import { socket } from '../../services/socket';
import { useToast } from '../../context/ToastContext';
import { formatPrice, formatDateTime } from '../../utils/formatters';

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS_COLS = [
  { key: 'received',  label: 'Received',  color: '#3b82f6', bg: '#eff6ff' },
  { key: 'preparing', label: 'Preparing', color: '#f59e0b', bg: '#fffbeb' },
  { key: 'completed', label: 'Completed', color: '#16a34a', bg: '#f0fdf4' },
];

const URGENCY_THRESHOLDS = {
  amber: 10 * 60,
  red:   20 * 60,
};

const COLLECTED_DISMISS_SECONDS = 15;

// ─── Helpers ─────────────────────────────────────────────────────────────────

const secondsToDisplay = (secs) => {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return m > 0
    ? `${m}m ${String(s).padStart(2, '0')}s`
    : `${s}s`;
};

const getUrgencyColor = (seconds) => {
  if (seconds >= URGENCY_THRESHOLDS.red)   return '#dc2626';
  if (seconds >= URGENCY_THRESHOLDS.amber) return '#d97706';
  return '#16a34a';
};

// ─── Live order timer ─────────────────────────────────────────────────────────

const LiveTimer = ({ createdAt, stoppedAt }) => {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = new Date(createdAt).getTime();

    if (stoppedAt) {
      const stop = new Date(stoppedAt).getTime();
      setElapsed(Math.round((stop - start) / 1000));
      return;
    }

    const tick = () => {
      setElapsed(Math.round((Date.now() - start) / 1000));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [createdAt, stoppedAt]);

  const color = stoppedAt ? '#6b7280' : getUrgencyColor(elapsed);

  return (
    <span style={{
      fontFamily: 'monospace',
      fontWeight: 700,
      fontSize: '0.85rem',
      color,
      background: color + '15',
      padding: '2px 8px',
      borderRadius: '4px',
    }}>
      ⏱ {secondsToDisplay(elapsed)}
    </span>
  );
};

// ─── Collected countdown ──────────────────────────────────────────────────────

const CollectedCountdown = ({ onDone }) => {
  const [secs, setSecs] = useState(COLLECTED_DISMISS_SECONDS);

  useEffect(() => {
    if (secs <= 0) { onDone(); return; }
    const id = setTimeout(() => setSecs(s => s - 1), 1000);
    return () => clearTimeout(id);
  }, [secs]);

  return (
    <div style={{
      display: 'flex', alignItems: 'center',
      justifyContent: 'space-between',
      background: '#f0fdf4',
      border: '1px solid #86efac',
      borderRadius: 'var(--border-radius)',
      padding: '8px 12px',
      marginTop: '8px',
    }}>
      <span style={{ color: '#16a34a', fontWeight: 600, fontSize: '0.85rem' }}>
        ✅ Collected — removing in {secs}s
      </span>
      <button
        onClick={onDone}
        style={{
          background: 'none', border: 'none',
          color: '#9ca3af', cursor: 'pointer',
          fontSize: '0.8rem',
        }}
      >
        dismiss
      </button>
    </div>
  );
};

// ─── Daily stats bar ──────────────────────────────────────────────────────────

const DailyStats = ({ stats, loading }) => {
  if (loading) return (
    <div style={{
      display: 'flex', gap: '1rem',
      flexWrap: 'wrap', justifyContent: 'flex-end',
    }}>
      {[1,2,3,4].map(i => (
        <div key={i} style={{
          width: '110px', height: '56px',
          background: '#e5e7eb', borderRadius: 'var(--border-radius)',
          animation: 'pulse 1.5s infinite',
        }} />
      ))}
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}`}</style>
    </div>
  );

  const statCards = [
    {
      label: 'Orders Today',
      value: stats?.total ?? 0,
      icon: '📋',
      color: '#3b82f6',
    },
    {
      label: 'Active Now',
      value: (stats?.byStatus?.received ?? 0) + (stats?.byStatus?.preparing ?? 0),
      icon: '🔥',
      color: '#f59e0b',
    },
    {
      label: 'Avg Time',
      value: stats?.avgCompletionTime ?? '—',
      icon: '⏱',
      color: '#8b5cf6',
    },
    {
      label: 'Revenue',
      value: stats?.revenue ? `€${stats.revenue}` : '€0',
      icon: '💶',
      color: '#16a34a',
    },
  ];

  return (
    <div style={{
      display: 'flex', gap: '0.75rem',
      flexWrap: 'wrap', justifyContent: 'flex-end',
    }}>
      {statCards.map(card => (
        <div key={card.label} style={{
          background: 'var(--color-white)',
          borderRadius: 'var(--border-radius)',
          padding: '0.75rem 1rem',
          boxShadow: 'var(--shadow-sm)',
          minWidth: '100px', textAlign: 'center',
          borderTop: `3px solid ${card.color}`,
        }}>
          <div style={{ fontSize: '1.2rem', marginBottom: '2px' }}>
            {card.icon}
          </div>
          <div style={{
            fontWeight: 800, fontSize: '1.1rem',
            color: card.color,
          }}>
            {card.value}
          </div>
          <div style={{
            fontSize: '0.72rem', color: '#9ca3af',
            fontWeight: 500,
          }}>
            {card.label}
          </div>
        </div>
      ))}
    </div>
  );
};

// ─── Order card ───────────────────────────────────────────────────────────────

const OrderCard = ({ order, onClick, onCollected, onDismiss, collecting }) => {
  const isCollecting = collecting === order.id;
  const elapsedSeconds = order.completionTimeSeconds;

  return (
    <div style={{
      background: 'var(--color-white)',
      borderRadius: 'var(--border-radius)',
      padding: '1rem',
      borderLeft: `4px solid ${
        STATUS_COLS.find(c => c.key === order.status)?.color || '#e5e7eb'
      }`,
      boxShadow: 'var(--shadow-sm)',
      transition: 'box-shadow 0.2s, opacity 0.3s',
      opacity: isCollecting ? 0.85 : 1,
    }}
    onMouseEnter={e => {
      if (!isCollecting) e.currentTarget.style.boxShadow = 'var(--shadow-md)';
    }}
    onMouseLeave={e => {
      e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
    }}
    >
      {/* Top row */}
      <div
        onClick={onClick}
        style={{ cursor: 'pointer' }}
      >
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'flex-start', marginBottom: '6px',
        }}>
          <span style={{
            fontWeight: 700, color: 'var(--color-primary)',
            fontSize: '0.9rem',
          }}>
            {order.orderReference}
          </span>
          <span style={{
            background: order.paymentMethod === 'card' ? '#f0fdf4' : '#fffbeb',
            color: order.paymentMethod === 'card' ? '#16a34a' : '#d97706',
            fontSize: '0.7rem', fontWeight: 700,
            padding: '2px 6px', borderRadius: '4px',
          }}>
            {order.paymentMethod === 'card' ? 'PAID' : 'COUNTER'}
          </span>
        </div>

        <div style={{
          color: '#6b7280', fontSize: '0.85rem', marginBottom: '6px',
        }}>
          {order.customerName}
          {order.customerPhone && (
            <span style={{ marginLeft: '8px', color: '#9ca3af' }}>
              {order.customerPhone}
            </span>
          )}
        </div>

        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', marginBottom: '6px',
        }}>
          <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>
            {(order.items || []).length} item(s)
          </span>
          <span style={{
            color: 'var(--color-highlight)',
            fontWeight: 700, fontSize: '0.95rem',
          }}>
            {formatPrice(order.totalAmount)}
          </span>
        </div>

        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <span style={{ color: '#9ca3af', fontSize: '0.75rem' }}>
            {formatDateTime(order.createdAt)}
          </span>
          <LiveTimer
            createdAt={order.createdAt}
            stoppedAt={order.completedAt || order.collectedAt || null}
          />
        </div>

        {order.specialInstructions && (
          <div style={{
            marginTop: '8px',
            background: '#fffbeb',
            border: '1px solid #fde68a',
            borderRadius: '4px',
            padding: '4px 8px',
            fontSize: '0.78rem',
            color: '#92400e',
          }}>
            📝 {order.specialInstructions}
          </div>
        )}
      </div>

      {/* Collected button for completed orders */}
      {order.status === 'completed' && !isCollecting && (
        <button
          onClick={(e) => { e.stopPropagation(); onCollected(order.id); }}
          style={{
            marginTop: '10px',
            width: '100%', padding: '8px',
            background: 'var(--color-primary)',
            color: 'var(--color-white)',
            border: 'none', borderRadius: 'var(--border-radius)',
            fontWeight: 700, fontSize: '0.85rem',
            cursor: 'pointer', transition: 'opacity 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
          onMouseLeave={e => e.currentTarget.style.opacity = '1'}
        >
          ✅ Mark as Collected
        </button>
      )}

      {/* Countdown after collected */}
      {isCollecting && (
        <CollectedCountdown onDone={() => onDismiss(order.id)} />
      )}
    </div>
  );
};

// ─── Order detail modal ───────────────────────────────────────────────────────

const OrderModal = ({ order, onClose, onStatusUpdate, updatingId }) => {
  const [checkedItems, setCheckedItems] = useState({});
  if (!order) return null;

  const toggleItem = (itemId) =>
    setCheckedItems(prev => ({ ...prev, [itemId]: !prev[itemId] }));

  const allChecked = (order.items || []).every(i => checkedItems[i.id]);
  const checkedCount = Object.values(checkedItems).filter(Boolean).length;
  const totalItems = (order.items || []).length;

  const completionDisplay = order.completionTimeSeconds !== null
    && order.completionTimeSeconds !== undefined
      ? secondsToDisplay(order.completionTimeSeconds)
      : null;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.5)',
        zIndex: 1000, display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'var(--color-white)',
          borderRadius: 'var(--border-radius-lg)',
          width: '100%', maxWidth: '540px',
          maxHeight: '90vh', overflow: 'auto',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        {/* Modal header */}
        <div style={{
          background: 'var(--color-primary)',
          padding: '1.25rem 1.5rem',
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div>
            <h3 style={{ color: 'var(--color-white)', margin: 0 }}>
              {order.orderReference}
            </h3>
            <div style={{
              color: 'var(--color-secondary)',
              fontSize: '0.8rem', marginTop: '2px',
            }}>
              {formatDateTime(order.createdAt)}
            </div>
          </div>
          <button onClick={onClose} style={{
            background: 'none', border: 'none',
            color: 'var(--color-white)',
            fontSize: '1.5rem', cursor: 'pointer',
          }}>✕</button>
        </div>

        <div style={{ padding: '1.5rem' }}>

          {/* Customer info */}
          <div style={{
            background: 'var(--color-background)',
            borderRadius: 'var(--border-radius)',
            padding: '1rem', marginBottom: '1.25rem',
            fontSize: '0.9rem',
          }}>
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr',
              gap: '0.5rem',
            }}>
              <div>
                <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>
                  Customer
                </span>
                <div style={{ fontWeight: 600 }}>{order.customerName}</div>
              </div>
              <div>
                <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>
                  Payment
                </span>
                <div style={{
                  fontWeight: 700,
                  color: order.paymentMethod === 'card' ? '#16a34a' : '#d97706',
                }}>
                  {order.paymentMethod === 'card' ? 'PAID BY CARD' : 'PAY AT COUNTER'}
                </div>
              </div>
              <div>
                <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>
                  Email
                </span>
                <div>{order.customerEmail}</div>
              </div>
              {order.customerPhone && (
                <div>
                  <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>
                    Phone
                  </span>
                  <div>{order.customerPhone}</div>
                </div>
              )}
              <div>
                <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>
                  Timer
                </span>
                <div>
                  <LiveTimer
                    createdAt={order.createdAt}
                    stoppedAt={order.completedAt || order.collectedAt || null}
                  />
                </div>
              </div>
              {completionDisplay && (
                <div>
                  <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>
                    Completion time
                  </span>
                  <div style={{ fontWeight: 600, color: '#8b5cf6' }}>
                    {completionDisplay}
                  </div>
                </div>
              )}
            </div>
            {order.specialInstructions && (
              <div style={{
                marginTop: '0.75rem',
                background: '#fffbeb',
                border: '1px solid #fde68a',
                borderRadius: '4px',
                padding: '6px 10px',
                fontSize: '0.85rem', color: '#92400e',
              }}>
                📝 <strong>Note:</strong> {order.specialInstructions}
              </div>
            )}
          </div>

          {/* Items */}
          <h4 style={{
            marginBottom: '0.75rem', color: 'var(--color-primary)',
          }}>
            Items
            {order.status === 'preparing' && (
              <span style={{
                marginLeft: '8px', fontSize: '0.8rem',
                color: '#9ca3af', fontWeight: 400,
              }}>
                — tap each item to mark as done
              </span>
            )}
          </h4>

          {(order.items || []).map(item => (
            <div
              key={item.id}
              onClick={() => order.status === 'preparing' && toggleItem(item.id)}
              style={{
                display: 'flex', justifyContent: 'space-between',
                alignItems: 'flex-start', padding: '10px 12px',
                background: order.status === 'preparing'
                  ? (checkedItems[item.id] ? '#f0fdf4' : 'var(--color-background)')
                  : 'var(--color-background)',
                borderRadius: 'var(--border-radius)',
                marginBottom: '8px',
                border: order.status === 'preparing'
                  ? `1px solid ${checkedItems[item.id] ? '#86efac' : '#e5e7eb'}`
                  : '1px solid #e5e7eb',
                cursor: order.status === 'preparing' ? 'pointer' : 'default',
                transition: 'all 0.15s',
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                }}>
                  {order.status === 'preparing' && (
                    <span style={{ fontSize: '1.1rem' }}>
                      {checkedItems[item.id] ? '✅' : '⬜'}
                    </span>
                  )}
                  <strong>{item.menuItemName}</strong>
                  <span style={{ color: '#9ca3af', fontSize: '0.85rem' }}>
                    x{item.quantity}
                  </span>
                </div>
                {item.removedIngredients?.length > 0 && (
                  <div style={{
                    color: '#dc2626', fontSize: '0.8rem',
                    marginTop: '4px',
                    paddingLeft: order.status === 'preparing' ? '28px' : '0',
                  }}>
                    ✕ Remove: {item.removedIngredients.join(', ')}
                  </div>
                )}
              </div>
              <span style={{
                color: 'var(--color-highlight)',
                fontWeight: 700, whiteSpace: 'nowrap',
              }}>
                {formatPrice(item.itemTotal)}
              </span>
            </div>
          ))}

          {/* Total */}
          <div style={{
            textAlign: 'right', fontWeight: 800,
            fontSize: '1.1rem', marginTop: '1rem',
            padding: '0.75rem 0',
            borderTop: '1px solid #e5e7eb',
          }}>
            Total: {formatPrice(order.totalAmount)}
          </div>

          {/* Action buttons */}
          <div style={{ marginTop: '1rem' }}>
            {order.status === 'received' && (
              <button
                onClick={() => onStatusUpdate(order.id, 'preparing')}
                disabled={updatingId === order.id}
                style={{
                  width: '100%', padding: '12px',
                  background: '#f59e0b', color: 'var(--color-white)',
                  border: 'none', borderRadius: 'var(--border-radius)',
                  fontWeight: 700, fontSize: '1rem', cursor: 'pointer',
                }}
              >
                {updatingId === order.id
                  ? 'Updating...'
                  : '✅ Accept → Start Preparing'}
              </button>
            )}

            {order.status === 'preparing' && (
              <>
                {/* Progress bar */}
                <div style={{
                  background: '#e5e7eb', borderRadius: '4px',
                  height: '6px', marginBottom: '12px', overflow: 'hidden',
                }}>
                  <div style={{
                    background: allChecked ? '#16a34a' : '#f59e0b',
                    height: '100%',
                    width: totalItems > 0
                      ? `${(checkedCount / totalItems) * 100}%`
                      : '0%',
                    transition: 'width 0.3s ease',
                  }} />
                </div>

                <button
                  onClick={() => onStatusUpdate(order.id, 'completed')}
                  disabled={!allChecked || updatingId === order.id}
                  style={{
                    width: '100%', padding: '12px',
                    background: allChecked ? '#16a34a' : '#e5e7eb',
                    color: allChecked ? 'var(--color-white)' : '#9ca3af',
                    border: 'none', borderRadius: 'var(--border-radius)',
                    fontWeight: 700, fontSize: '1rem',
                    cursor: allChecked ? 'pointer' : 'not-allowed',
                  }}
                >
                  {updatingId === order.id
                    ? 'Completing...'
                    : allChecked
                      ? '🎉 Mark as Complete'
                      : `Tick all items (${checkedCount}/${totalItems})`}
                </button>
              </>
            )}

            {(order.status === 'completed' || order.status === 'collected') && (
              <div style={{
                textAlign: 'center', padding: '1rem',
                background: '#f0fdf4',
                borderRadius: 'var(--border-radius)',
                color: '#16a34a', fontWeight: 600,
              }}>
                {order.status === 'collected'
                  ? '✅ Order collected by customer'
                  : '✅ Ready for collection — customer notified'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const EndOfDayModal = ({ onClose, onConfirmClose }) => {
  const [step, setStep] = useState('summary');
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [closing, setClosing] = useState(false);
  const [notes, setNotes] = useState('');
  const [done, setDone] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    adminReportsApi.getSummary()
      .then(res => setSummary(res.data.data))
      .catch(() => showToast('Failed to load summary', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const handleClose = async () => {
    setClosing(true);
    try {
      await adminReportsApi.closeDay(notes);
      setDone(true);
      setTimeout(() => {
        onConfirmClose();
        onClose();
      }, 2500);
    } catch {
      showToast('Failed to close day. Please try again.', 'error');
    } finally {
      setClosing(false);
    }
  };

  const StatRow = ({ label, value, sub, color }) => (
    <div style={{
      display: 'flex', justifyContent: 'space-between',
      alignItems: 'center', padding: '12px 0',
      borderBottom: '1px solid #f3f4f6',
    }}>
      <div>
        <div style={{ fontWeight: 600, color: 'var(--color-primary)' }}>
          {label}
        </div>
        {sub && (
          <div style={{ fontSize: '0.8rem', color: '#9ca3af' }}>{sub}</div>
        )}
      </div>
      <div style={{
        fontWeight: 800, fontSize: '1.1rem',
        color: color || 'var(--color-primary)',
      }}>
        {value}
      </div>
    </div>
  );

  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.65)',
      zIndex: 3000, display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      padding: '1rem',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: 'var(--color-white)',
        borderRadius: 'var(--border-radius-lg)',
        width: '100%', maxWidth: '520px',
        maxHeight: '90vh', overflow: 'auto',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
      }}>

        <div style={{
          background: 'var(--color-primary)',
          padding: '1.5rem',
          borderRadius: 'var(--border-radius-lg) var(--border-radius-lg) 0 0',
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div>
            <h2 style={{
              color: 'var(--color-secondary)',
              margin: 0, fontWeight: 800,
            }}>
              End of Day Report
            </h2>
            <p style={{
              color: 'rgba(255,255,255,0.6)',
              margin: '4px 0 0', fontSize: '0.85rem',
            }}>
              {summary?.date || new Date().toLocaleDateString('en-IE', {
                weekday: 'long', day: 'numeric',
                month: 'long', year: 'numeric',
              })}
            </p>
          </div>
          <button onClick={onClose} style={{
            background: 'none', border: 'none',
            color: 'rgba(255,255,255,0.7)',
            fontSize: '1.5rem', cursor: 'pointer',
          }}>✕</button>
        </div>

        <div style={{ padding: '1.5rem' }}>

          {done ? (
            <div style={{
              textAlign: 'center', padding: '3rem 1rem',
            }}>
              <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
              <h3 style={{ color: '#16a34a', marginBottom: '0.5rem' }}>
                Day Closed Successfully
              </h3>
              <p style={{ color: '#6b7280' }}>
                Report saved. Orders screen is resetting...
              </p>
            </div>
          ) : loading ? (
            <div style={{
              textAlign: 'center', padding: '3rem',
              color: '#9ca3af',
            }}>
              Loading today's summary...
            </div>
          ) : (
            <>
              {summary?.hasActiveOrders && (
                <div style={{
                  background: '#fffbeb',
                  border: '1px solid #fde68a',
                  borderRadius: 'var(--border-radius)',
                  padding: '12px 16px',
                  marginBottom: '1.25rem',
                  display: 'flex', gap: '10px',
                  alignItems: 'flex-start',
                }}>
                  <span style={{ fontSize: '1.2rem' }}>⚠️</span>
                  <div>
                    <div style={{
                      fontWeight: 700, color: '#92400e',
                      marginBottom: '2px',
                    }}>
                      Active orders still open
                    </div>
                    <div style={{
                      fontSize: '0.85rem', color: '#b45309',
                    }}>
                      {summary.activeOrderRefs.join(', ')}
                      {' '}— complete these before closing
                    </div>
                  </div>
                </div>
              )}

              <div style={{
                background: '#f0fdf4',
                borderRadius: 'var(--border-radius-lg)',
                padding: '1.25rem',
                marginBottom: '1.25rem',
                textAlign: 'center',
              }}>
                <div style={{
                  fontSize: '0.85rem', color: '#6b7280',
                  marginBottom: '4px',
                }}>
                  Total Revenue Today
                </div>
                <div style={{
                  fontSize: '2.5rem', fontWeight: 900,
                  color: '#16a34a',
                }}>
                  €{summary?.totalRevenue || '0.00'}
                </div>
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <StatRow
                  label="Total Orders"
                  sub="All orders placed today"
                  value={summary?.totalOrders || 0}
                />
                <StatRow
                  label="Completed Orders"
                  sub="Successfully fulfilled"
                  value={summary?.completedOrders || 0}
                  color="#16a34a"
                />
                <StatRow
                  label="Cancelled Orders"
                  value={summary?.cancelledOrders || 0}
                  color="#dc2626"
                />
                <StatRow
                  label="Card Payments"
                  sub={`${summary?.cardOrders || 0} orders`}
                  value={`€${summary?.cardRevenue || '0.00'}`}
                  color="#3b82f6"
                />
                <StatRow
                  label="Counter Payments"
                  sub={`${summary?.counterOrders || 0} orders`}
                  value={`€${summary?.counterRevenue || '0.00'}`}
                  color="#f59e0b"
                />
                {summary?.avgCompletionTime && (
                  <StatRow
                    label="Avg Completion Time"
                    sub="From order received to completed"
                    value={summary.avgCompletionTime}
                    color="#8b5cf6"
                  />
                )}
              </div>

              {step === 'summary' && (
                <>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{
                      display: 'block', fontWeight: 600,
                      fontSize: '0.85rem', marginBottom: '6px',
                      color: 'var(--color-primary)',
                    }}>
                      Notes for today (optional)
                    </label>
                    <textarea
                      value={notes}
                      onChange={e => setNotes(e.target.value)}
                      placeholder="Any notes about today's service..."
                      rows={3}
                      style={{
                        width: '100%', padding: '10px 12px',
                        border: '1.5px solid #e5e7eb',
                        borderRadius: 'var(--border-radius)',
                        fontSize: '0.9rem', resize: 'vertical',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  <button
                    onClick={() => setStep('confirm')}
                    style={{
                      width: '100%', padding: '14px',
                      background: 'var(--color-highlight)',
                      color: 'var(--color-white)',
                      border: 'none',
                      borderRadius: 'var(--border-radius)',
                      fontWeight: 700, fontSize: '1rem',
                      cursor: 'pointer',
                    }}
                  >
                    Close Sales for Today →
                  </button>
                </>
              )}

              {step === 'confirm' && (
                <div style={{
                  background: '#fef2f2',
                  border: '2px solid #fecaca',
                  borderRadius: 'var(--border-radius-lg)',
                  padding: '1.5rem',
                  textAlign: 'center',
                }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>
                    🔒
                  </div>
                  <h3 style={{
                    color: '#dc2626', marginBottom: '0.5rem',
                  }}>
                    Close Sales for Today?
                  </h3>
                  <p style={{
                    color: '#6b7280', fontSize: '0.9rem',
                    marginBottom: '1.5rem', lineHeight: 1.6,
                  }}>
                    This will save today's report and clear the orders
                    screen. All order data is kept safely in the
                    database — nothing is deleted.
                  </p>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '0.75rem',
                  }}>
                    <button
                      onClick={() => setStep('summary')}
                      style={{
                        padding: '12px',
                        background: 'var(--color-white)',
                        color: 'var(--color-primary)',
                        border: '2px solid #e5e7eb',
                        borderRadius: 'var(--border-radius)',
                        fontWeight: 700, cursor: 'pointer',
                        fontSize: '0.95rem',
                      }}
                    >
                      ← Go Back
                    </button>
                    <button
                      onClick={handleClose}
                      disabled={closing}
                      style={{
                        padding: '12px',
                        background: closing ? '#e5e7eb' : '#dc2626',
                        color: closing ? '#9ca3af' : 'var(--color-white)',
                        border: 'none',
                        borderRadius: 'var(--border-radius)',
                        fontWeight: 700, cursor: closing
                          ? 'not-allowed' : 'pointer',
                        fontSize: '0.95rem',
                      }}
                    >
                      {closing ? 'Closing...' : 'Yes, Close Day'}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Main page ────────────────────────────────────────────────────────────────

const AdminOrdersPage = () => {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [collecting, setCollecting] = useState(null);
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [showEndOfDay, setShowEndOfDay] = useState(false);
  const statsIntervalRef = useRef(null);

  const loadStats = useCallback(async () => {
    try {
      const res = await adminOrdersApi.getDailyStats();
      setStats(res.data.data);
    } catch {
      // silently fail — stats are non-critical
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadOrders = useCallback(async () => {
    try {
      const res = await adminOrdersApi.getAll();
      setOrders(res.data.data);
    } catch {
      showToast('Failed to load orders', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
    loadStats();

    // Refresh stats every 60 seconds
    statsIntervalRef.current = setInterval(loadStats, 60000);

    socket.connect();
    socket.emit('join_admin');

    socket.on('new_order', (order) => {
      setOrders(prev => [order, ...prev]);
      loadStats();
      showToast(`🛒 New order: ${order.orderReference}`, 'info');
      if (Notification.permission === 'granted') {
        new Notification('New WrapMaster Order', {
          body: `${order.orderReference} — ${order.customerName}`,
        });
      }
    });

    socket.on('order_updated', (order) => {
      setOrders(prev => prev.map(o => o.id === order.id ? order : o));
      setSelected(prev => prev?.id === order.id ? order : prev);
      loadStats();
    });

    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }

    return () => {
      clearInterval(statsIntervalRef.current);
      socket.off('new_order');
      socket.off('order_updated');
      socket.disconnect();
    };
  }, []);

  const updateStatus = async (orderId, status) => {
    setUpdatingId(orderId);
    try {
      await adminOrdersApi.updateStatus(orderId, status);
      if (status === 'completed') {
        showToast('Order completed! Customer notified by email.', 'success');
        setSelected(null);
      }
      loadStats();
    } catch {
      showToast('Failed to update order', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCollected = async (orderId) => {
    try {
      await adminOrdersApi.markCollected(orderId);
      setCollecting(orderId);
      setSelected(null);
      loadStats();
    } catch {
      showToast('Failed to mark as collected', 'error');
    }
  };

  const handleConfirmClose = () => {
    setOrders([]);
    setStats(null);
    setStatsLoading(true);
    setTimeout(() => {
      loadStats();
    }, 800);
    showToast('Day closed successfully. Starting fresh session.', 'success');
  };

  const handleDismiss = (orderId) => {
    setCollecting(null);
    setOrders(prev => prev.filter(o => o.id !== orderId));
  };

  const byStatus = (status) =>
    orders
      .filter(o => o.status === status)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <AdminLayout>
      {/* Page header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'flex-start', marginBottom: '1.5rem',
        flexWrap: 'wrap', gap: '1rem',
      }}>
        <div>
          <div style={{
            display: 'flex', alignItems: 'center',
            gap: '1rem', flexWrap: 'wrap',
          }}>
            <h1 style={{
              color: 'var(--color-primary)',
              fontWeight: 800, margin: 0,
            }}>
              Live Orders
            </h1>
            <button
              onClick={() => setShowEndOfDay(true)}
              style={{
                background: 'var(--color-primary)',
                color: 'var(--color-secondary)',
                border: '2px solid var(--color-secondary)',
                borderRadius: 'var(--border-radius)',
                padding: '6px 16px',
                fontWeight: 700, fontSize: '0.85rem',
                cursor: 'pointer',
                display: 'flex', alignItems: 'center',
                gap: '6px',
              }}
            >
              🔒 End of Day
            </button>
          </div>
          <p style={{
            color: '#6b7280', fontSize: '0.9rem', margin: '4px 0 0',
          }}>
            Updates in real-time — no refresh needed
          </p>
        </div>

        <DailyStats stats={stats} loading={statsLoading} />
      </div>

      {/* Kanban columns */}
      {loading ? (
        <p style={{ color: '#9ca3af' }}>Loading orders...</p>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '1.5rem', alignItems: 'start',
        }}>
          {STATUS_COLS.map(col => (
            <div key={col.key}>

              {/* Column header */}
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                alignItems: 'center', marginBottom: '1rem',
                padding: '0 4px',
              }}>
                <h3 style={{
                  color: col.color, fontWeight: 700, margin: 0,
                  fontSize: '1rem',
                }}>
                  {col.label}
                </h3>
                <span style={{
                  background: col.bg, color: col.color,
                  borderRadius: '20px', padding: '2px 10px',
                  fontSize: '0.85rem', fontWeight: 700,
                }}>
                  {byStatus(col.key).length}
                </span>
              </div>

              {/* Order cards */}
              <div style={{
                display: 'flex', flexDirection: 'column',
                gap: '0.75rem',
              }}>
                {byStatus(col.key).length === 0 ? (
                  <div style={{
                    background: '#f8fafc',
                    borderRadius: 'var(--border-radius)',
                    padding: '2rem', textAlign: 'center',
                    color: '#9ca3af', fontSize: '0.9rem',
                    border: '1px dashed #e5e7eb',
                  }}>
                    No orders
                  </div>
                ) : (
                  byStatus(col.key).map(order => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      onClick={() => setSelected(order)}
                      onCollected={handleCollected}
                      onDismiss={handleDismiss}
                      collecting={collecting}
                    />
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Order detail modal */}
      {selected && (
        <OrderModal
          order={selected}
          onClose={() => setSelected(null)}
          onStatusUpdate={updateStatus}
          updatingId={updatingId}
        />
      )}

      {showEndOfDay && (
        <EndOfDayModal
          onClose={() => setShowEndOfDay(false)}
          onConfirmClose={handleConfirmClose}
        />
      )}

    </AdminLayout>
  );
};

export default AdminOrdersPage;