import React, { useState, useEffect } from 'react';
import AdminLayout from '../../components/shared/AdminLayout';
import { adminOpeningHoursApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { dayNames } from '../../utils/formatters';

const AdminOpeningHoursPage = () => {
  const { showToast } = useToast();
  const [days, setDays] = useState([]);
  const [special, setSpecial] = useState([]);
  const [saving, setSaving] = useState(false);
  const [newSpecial, setNewSpecial] = useState({
    specialDate: '', label: '', openTime: '', closeTime: '', isClosed: false,
  });

  useEffect(() => {
    adminOpeningHoursApi.getAll()
      .then(res => {
        setDays(res.data.data.regular.sort((a, b) => a.dayOfWeek - b.dayOfWeek));
        setSpecial(res.data.data.special);
      })
      .catch(() => showToast('Failed to load', 'error'));
  }, []);

  const updateDay = (index, field, value) => {
    setDays(prev => prev.map((d, i) => i === index ? { ...d, [field]: value } : d));
  };

  const saveAll = async () => {
    setSaving(true);
    try {
      await adminOpeningHoursApi.updateRegular(days);
      showToast('Opening hours saved!');
    } catch { showToast('Failed to save', 'error'); }
    finally { setSaving(false); }
  };

  const addSpecial = async () => {
    if (!newSpecial.specialDate || !newSpecial.label) {
      showToast('Date and label required', 'error'); return;
    }
    try {
      await adminOpeningHoursApi.addSpecial(newSpecial);
      showToast('Special hours added!');
      setNewSpecial({ specialDate:'', label:'', openTime:'', closeTime:'', isClosed:false });
      const res = await adminOpeningHoursApi.getAll();
      setSpecial(res.data.data.special);
    } catch { showToast('Failed to add', 'error'); }
  };

  const deleteSpecial = async (id) => {
    try {
      await adminOpeningHoursApi.deleteSpecial(id);
      setSpecial(prev => prev.filter(s => s.id !== id));
      showToast('Deleted');
    } catch { showToast('Failed to delete', 'error'); }
  };

  const inputStyle = {
    padding: '6px 10px', border: '1.5px solid #e5e7eb',
    borderRadius: 'var(--border-radius)', fontSize: '0.85rem',
  };

  return (
    <AdminLayout>
      <h1 style={{ color: 'var(--color-primary)', fontWeight: 800, marginBottom: '2rem' }}>
        Opening Hours
      </h1>

      <div style={{
        background: 'var(--color-white)', borderRadius: 'var(--border-radius-lg)',
        padding: '1.5rem', marginBottom: '2rem', boxShadow: 'var(--shadow-sm)',
      }}>
        <h2 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>
          Regular Hours
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {days.map((day, i) => (
            <div key={day.dayOfWeek} style={{
              display: 'flex', alignItems: 'center',
              gap: '1rem', padding: '10px',
              background: 'var(--color-background)',
              borderRadius: 'var(--border-radius)',
              flexWrap: 'wrap',
            }}>
              <span style={{
                width: '100px', fontWeight: 600, fontSize: '0.9rem',
              }}>
                {dayNames[day.dayOfWeek]}
              </span>
              <label style={{
                display: 'flex', alignItems: 'center',
                gap: '6px', fontSize: '0.85rem',
              }}>
                <input type="checkbox" checked={day.isClosed}
                  onChange={e => updateDay(i, 'isClosed', e.target.checked)} />
                Closed
              </label>
              {!day.isClosed && (
                <>
                  <input type="time" value={day.openTime || ''} style={inputStyle}
                    onChange={e => updateDay(i, 'openTime', e.target.value)} />
                  <span style={{ color: '#6b7280' }}>to</span>
                  <input type="time" value={day.closeTime || ''} style={inputStyle}
                    onChange={e => updateDay(i, 'closeTime', e.target.value)} />
                </>
              )}
            </div>
          ))}
        </div>
        <button onClick={saveAll} disabled={saving} style={{
          marginTop: '1rem', padding: '10px 24px',
          background: 'var(--color-highlight)', color: 'var(--color-white)',
          border: 'none', borderRadius: 'var(--border-radius)',
          fontWeight: 700, cursor: 'pointer',
        }}>
          {saving ? 'Saving...' : 'Save All Hours'}
        </button>
      </div>

      <div style={{
        background: 'var(--color-white)', borderRadius: 'var(--border-radius-lg)',
        padding: '1.5rem', boxShadow: 'var(--shadow-sm)',
      }}>
        <h2 style={{ color: 'var(--color-primary)', marginBottom: '1rem' }}>
          Special Opening Hours
        </h2>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '0.75rem', marginBottom: '1rem',
          background: 'var(--color-background)',
          padding: '1rem', borderRadius: 'var(--border-radius)',
          alignItems: 'end',
        }}>
          {[
            { field: 'specialDate', label: 'Date', type: 'date' },
            { field: 'label', label: 'Label', type: 'text', placeholder: 'e.g. Christmas Day' },
            { field: 'openTime', label: 'Open', type: 'time' },
            { field: 'closeTime', label: 'Close', type: 'time' },
          ].map(({ field, label, type, placeholder }) => (
            <div key={field}>
              <label style={{
                display: 'block', fontSize: '0.8rem',
                fontWeight: 600, marginBottom: '4px',
              }}>{label}</label>
              <input type={type} placeholder={placeholder}
                value={newSpecial[field]}
                onChange={e => setNewSpecial(p => ({ ...p, [field]: e.target.value }))}
                style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' }} />
            </div>
          ))}
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
            <input type="checkbox" checked={newSpecial.isClosed}
              onChange={e => setNewSpecial(p => ({ ...p, isClosed: e.target.checked }))} />
            Closed
          </label>
          <button onClick={addSpecial} style={{
            padding: '8px 16px',
            background: 'var(--color-primary)', color: 'var(--color-white)',
            border: 'none', borderRadius: 'var(--border-radius)',
            fontWeight: 600, cursor: 'pointer',
          }}>
            Add
          </button>
        </div>

        {special.map(s => (
          <div key={s.id} style={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', padding: '10px 12px',
            background: 'var(--color-background)',
            borderRadius: 'var(--border-radius)', marginBottom: '8px',
          }}>
            <div>
              <span style={{ fontWeight: 600 }}>{s.label}</span>
              <span style={{ color: '#6b7280', fontSize: '0.85rem', marginLeft: '8px' }}>
                {s.specialDate} — {s.isClosed ? 'Closed' : `${s.openTime} to ${s.closeTime}`}
              </span>
            </div>
            <button onClick={() => deleteSpecial(s.id)} style={{
              background: '#fef2f2', color: '#dc2626',
              border: 'none', borderRadius: '6px',
              padding: '4px 10px', cursor: 'pointer', fontSize: '0.8rem',
            }}>
              Delete
            </button>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
};

export default AdminOpeningHoursPage;