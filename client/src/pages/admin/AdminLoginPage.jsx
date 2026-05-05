import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const AdminLoginPage = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/admin/orders');
    } catch {
      showToast('Invalid email or password', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      background: 'var(--color-primary)', padding: '2rem',
    }}>
      <div style={{
        background: 'var(--color-white)',
        borderRadius: 'var(--border-radius-lg)',
        padding: '2.5rem', width: '100%', maxWidth: '420px',
        boxShadow: 'var(--shadow-lg)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🌯</div>
          <h1 style={{
            color: 'var(--color-primary)', fontWeight: 800,
            fontSize: '1.5rem', marginBottom: '0.25rem',
          }}>
            WrapMaster
          </h1>
          <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>
            Staff Login
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{
          display: 'flex', flexDirection: 'column', gap: '1rem',
        }}>
          <div>
            <label style={{
              display: 'block', fontWeight: 600,
              marginBottom: '4px', color: 'var(--color-primary)',
              fontSize: '0.9rem',
            }}>
              Email Address
            </label>
            <input
              type="email" required
              value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              style={{
                width: '100%', padding: '10px 12px',
                border: '1.5px solid #e5e7eb',
                borderRadius: 'var(--border-radius)',
                fontSize: '0.95rem', outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div>
            <label style={{
              display: 'block', fontWeight: 600,
              marginBottom: '4px', color: 'var(--color-primary)',
              fontSize: '0.9rem',
            }}>
              Password
            </label>
            <input
              type="password" required
              value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              style={{
                width: '100%', padding: '10px 12px',
                border: '1.5px solid #e5e7eb',
                borderRadius: 'var(--border-radius)',
                fontSize: '0.95rem', outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <button
            type="submit" disabled={loading}
            style={{
              background: 'var(--color-primary)',
              color: 'var(--color-white)',
              border: 'none', borderRadius: 'var(--border-radius)',
              padding: '12px', fontWeight: 700,
              fontSize: '1rem', cursor: loading ? 'not-allowed' : 'pointer',
              marginTop: '0.5rem', opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLoginPage;
