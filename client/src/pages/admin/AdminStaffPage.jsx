import React, { useState } from 'react';
import AdminLayout from '../../components/shared/AdminLayout';
import { useApi } from '../../hooks/useApi';
import { adminStaffApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/formatters';

const AdminStaffPage = () => {
  const { showToast } = useToast();
  const { data: staff, execute: reload } = useApi(adminStaffApi.getAll);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name:'', email:'', password:'', role:'staff' });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!form.name || !form.email || !form.password) {
      showToast('All fields required', 'error'); return;
    }
    setSaving(true);
    try {
      await adminStaffApi.create(form);
      showToast('Staff account created!');
      setForm({ name:'', email:'', password:'', role:'staff' });
      setShowForm(false);
      reload();
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to create', 'error');
    } finally { setSaving(false); }
  };

  const toggleActive = async (member) => {
    try {
      await adminStaffApi.update(member.id, { isActive: !member.isActive });
      showToast(member.isActive ? 'Account deactivated' : 'Account activated');
      reload();
    } catch { showToast('Failed to update', 'error'); }
  };

  return (
    <AdminLayout>
      <h1 style={{ color: 'var(--color-primary)', fontWeight: 800, marginBottom: '2rem' }}>
        Staff Accounts
      </h1>

      <div style={{
        background: 'var(--color-white)', borderRadius: 'var(--border-radius-lg)',
        padding: '1.5rem', boxShadow: 'var(--shadow-sm)',
      }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem',
        }}>
          <h2 style={{ color: 'var(--color-primary)', margin: 0 }}>All Staff</h2>
          <button onClick={() => setShowForm(!showForm)} style={{
            background: 'var(--color-primary)', color: 'var(--color-white)',
            border: 'none', borderRadius: 'var(--border-radius)',
            padding: '8px 16px', cursor: 'pointer', fontWeight: 600,
          }}>
            + Add Staff
          </button>
        </div>

        {showForm && (
          <div style={{
            background: 'var(--color-background)', borderRadius: 'var(--border-radius)',
            padding: '1.25rem', marginBottom: '1.5rem',
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '0.75rem', alignItems: 'end',
          }}>
            {[
              { field: 'name', label: 'Full Name', placeholder: 'Jane Smith' },
              { field: 'email', label: 'Email', placeholder: 'jane@example.com' },
              { field: 'password', label: 'Password', placeholder: 'Min 6 chars' },
            ].map(({ field, label, placeholder }) => (
              <div key={field}>
                <label style={{ display:'block', fontWeight:600, fontSize:'0.8rem', marginBottom:'4px' }}>
                  {label}
                </label>
                <input
                  type={field === 'password' ? 'password' : 'text'}
                  placeholder={placeholder}
                  value={form[field]}
                  onChange={e => setForm(p => ({ ...p, [field]: e.target.value }))}
                  style={{
                    width:'100%', padding:'8px 10px',
                    border:'1.5px solid #e5e7eb',
                    borderRadius:'var(--border-radius)',
                    fontSize:'0.85rem', boxSizing:'border-box',
                  }}
                />
              </div>
            ))}
            <div>
              <label style={{ display:'block', fontWeight:600, fontSize:'0.8rem', marginBottom:'4px' }}>
                Role
              </label>
              <select
                value={form.role}
                onChange={e => setForm(p => ({ ...p, role: e.target.value }))}
                style={{
                  width:'100%', padding:'8px 10px',
                  border:'1.5px solid #e5e7eb',
                  borderRadius:'var(--border-radius)',
                  fontSize:'0.85rem', boxSizing:'border-box',
                }}
              >
                <option value="staff">Staff</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <button onClick={save} disabled={saving} style={{
              background: 'var(--color-highlight)', color: 'var(--color-white)',
              border: 'none', borderRadius: 'var(--border-radius)',
              padding: '8px 20px', cursor: 'pointer', fontWeight: 700,
            }}>
              {saving ? '...' : 'Create'}
            </button>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {(staff || []).map(member => (
            <div key={member.id} style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'center', padding: '12px',
              background: member.isActive ? 'var(--color-background)' : '#f9f9f9',
              borderRadius: 'var(--border-radius)',
              opacity: member.isActive ? 1 : 0.6,
              flexWrap: 'wrap', gap: '0.5rem',
            }}>
              <div>
                <div style={{ fontWeight: 600 }}>{member.name}</div>
                <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>{member.email}</div>
                <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                  Last login: {member.lastLoginAt ? formatDate(member.lastLoginAt) : 'Never'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <span style={{
                  padding: '3px 10px', borderRadius: '20px', fontSize: '0.75rem',
                  fontWeight: 700,
                  background: member.role === 'admin' ? '#fef3c7' : '#f0f9ff',
                  color: member.role === 'admin' ? '#d97706' : '#0369a1',
                }}>
                  {member.role}
                </span>
                <button
                  onClick={() => toggleActive(member)}
                  style={{
                    padding: '5px 12px',
                    background: member.isActive ? '#fef2f2' : '#f0fdf4',
                    color: member.isActive ? '#dc2626' : '#16a34a',
                    border: 'none', borderRadius: '6px',
                    cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem',
                  }}
                >
                  {member.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminStaffPage;