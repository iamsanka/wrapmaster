import React, { useState, useEffect } from 'react';
import AdminLayout from '../../components/shared/AdminLayout';
import { adminNotificationsApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const AdminNotificationsPage = () => {
  const { showToast } = useToast();
  const [panels, setPanels] = useState([]);
  const [saving, setSaving] = useState(null);

  useEffect(() => {
    adminNotificationsApi.getAll()
      .then(res => setPanels(res.data.data))
      .catch(() => showToast('Failed to load', 'error'));
  }, []);

  const update = (index, field, value) => {
    setPanels(prev => prev.map((p, i) => i === index ? { ...p, [field]: value } : p));
  };

  const save = async (panel) => {
    setSaving(panel.id);
    try {
      await adminNotificationsApi.update(panel.id, {
        title: panel.title,
        content: panel.content,
        isActive: panel.isActive,
      });
      showToast('Notification saved! Changes are live.');
    } catch { showToast('Failed to save', 'error'); }
    finally { setSaving(null); }
  };

  return (
    <AdminLayout>
      <h1 style={{ color: 'var(--color-primary)', fontWeight: 800, marginBottom: '0.5rem' }}>
        Notification Panels
      </h1>
      <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
        These appear on the homepage below the hero section.
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '1.5rem',
      }}>
        {panels.map((panel, i) => (
          <div key={panel.id} style={{
            background: 'var(--color-white)',
            borderRadius: 'var(--border-radius-lg)',
            padding: '1.5rem', boxShadow: 'var(--shadow-sm)',
          }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'center', marginBottom: '1rem',
            }}>
              <h3 style={{ color: 'var(--color-primary)', margin: 0 }}>
                {panel.panelKey === 'left' ? 'Left Panel' : 'Right Panel'}
              </h3>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px',
                cursor: 'pointer', fontSize: '0.85rem', color: '#6b7280' }}>
                <input type="checkbox" checked={panel.isActive}
                  onChange={e => update(i, 'isActive', e.target.checked)} />
                Active
              </label>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{
                display: 'block', fontWeight: 600, fontSize: '0.85rem',
                marginBottom: '4px', color: 'var(--color-primary)',
              }}>Title</label>
              <input
                value={panel.title}
                onChange={e => update(i, 'title', e.target.value)}
                style={{
                  width: '100%', padding: '8px 12px',
                  border: '1.5px solid #e5e7eb',
                  borderRadius: 'var(--border-radius)',
                  fontSize: '0.9rem', boxSizing: 'border-box',
                }}
              />
            </div>

            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{
                display: 'block', fontWeight: 600, fontSize: '0.85rem',
                marginBottom: '4px', color: 'var(--color-primary)',
              }}>Content</label>
              <textarea
                value={panel.content}
                onChange={e => update(i, 'content', e.target.value)}
                rows={5}
                style={{
                  width: '100%', padding: '8px 12px',
                  border: '1.5px solid #e5e7eb',
                  borderRadius: 'var(--border-radius)',
                  fontSize: '0.9rem', resize: 'vertical',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <button
              onClick={() => save(panel)}
              disabled={saving === panel.id}
              style={{
                width: '100%', padding: '10px',
                background: 'var(--color-highlight)',
                color: 'var(--color-white)',
                border: 'none', borderRadius: 'var(--border-radius)',
                fontWeight: 700, cursor: 'pointer',
              }}
            >
              {saving === panel.id ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
};

export default AdminNotificationsPage;