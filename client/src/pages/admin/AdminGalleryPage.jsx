import React, { useState } from 'react';
import AdminLayout from '../../components/shared/AdminLayout';
import { useApi } from '../../hooks/useApi';
import { adminGalleryApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import ImageUploader from '../../components/admin/ImageUploader';

const AdminGalleryPage = () => {
  const { showToast } = useToast();
  const { data: images, execute: reload } = useApi(adminGalleryApi.getAll);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ imageUrl: '', altText: '' });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!form.imageUrl.trim()) {
      showToast('Please upload an image first', 'error');
      return;
    }
    setSaving(true);
    try {
      await adminGalleryApi.add(form);
      showToast('Image added to gallery!');
      setForm({ imageUrl: '', altText: '' });
      setShowForm(false);
      reload();
    } catch {
      showToast('Failed to add image', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (img) => {
    try {
      await adminGalleryApi.update(img.id, { isActive: !img.isActive });
      showToast(img.isActive ? 'Image hidden from gallery' : 'Image visible in gallery');
      reload();
    } catch {
      showToast('Failed to update', 'error');
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this image from the gallery?')) return;
    try {
      await adminGalleryApi.remove(id);
      showToast('Image deleted');
      reload();
    } catch {
      showToast('Failed to delete', 'error');
    }
  };

  return (
    <AdminLayout>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{
          color: 'var(--color-primary)',
          fontWeight: 800, margin: 0,
        }}>
          Gallery
        </h1>
        <p style={{ color: '#6b7280', margin: '4px 0 0', fontSize: '0.9rem' }}>
          Images shown in the gallery section on the homepage
        </p>
      </div>

      <div style={{
        background: 'var(--color-white)',
        borderRadius: 'var(--border-radius-lg)',
        padding: '1.5rem',
        boxShadow: 'var(--shadow-sm)',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', marginBottom: '1.5rem',
        }}>
          <h2 style={{ color: 'var(--color-primary)', margin: 0 }}>
            Gallery Images
          </h2>
          <button
            onClick={() => setShowForm(!showForm)}
            style={{
              background: 'var(--color-primary)',
              color: 'var(--color-white)',
              border: 'none',
              borderRadius: 'var(--border-radius)',
              padding: '8px 16px',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '0.9rem',
            }}
          >
            {showForm ? 'Cancel' : '+ Add Image'}
          </button>
        </div>

        {/* Upload form */}
        {showForm && (
          <div style={{
            background: 'var(--color-background)',
            borderRadius: 'var(--border-radius-lg)',
            padding: '1.5rem',
            marginBottom: '2rem',
            border: '1px solid #e5e7eb',
          }}>
            <h3 style={{
              color: 'var(--color-primary)',
              margin: '0 0 1.25rem',
              fontSize: '1rem',
            }}>
              Upload New Image
            </h3>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1.5rem',
              alignItems: 'start',
            }}>
              {/* Left — image uploader */}
              <ImageUploader
                label="Gallery Image *"
                currentUrl={form.imageUrl}
                onUpload={(url) => setForm(p => ({ ...p, imageUrl: url }))}
              />

              {/* Right — alt text and save */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                justifyContent: 'space-between',
                height: '100%',
              }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontWeight: 600,
                    fontSize: '0.8rem',
                    marginBottom: '6px',
                    color: 'var(--color-primary)',
                  }}>
                    Alt Text (description)
                  </label>
                  <input
                    placeholder="e.g. Freshly made chicken wrap"
                    value={form.altText}
                    onChange={e => setForm(p => ({ ...p, altText: e.target.value }))}
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      border: '1.5px solid #e5e7eb',
                      borderRadius: 'var(--border-radius)',
                      fontSize: '0.9rem',
                      boxSizing: 'border-box',
                    }}
                  />
                  <p style={{
                    color: '#9ca3af',
                    fontSize: '0.78rem',
                    marginTop: '6px',
                  }}>
                    Describes the image for accessibility
                  </p>
                </div>

                {form.imageUrl && (
                  <div style={{
                    background: '#f0fdf4',
                    border: '1px solid #86efac',
                    borderRadius: 'var(--border-radius)',
                    padding: '8px 12px',
                    fontSize: '0.82rem',
                    color: '#16a34a',
                    fontWeight: 600,
                  }}>
                    {'✓ Image uploaded successfully'}
                  </div>
                )}

                <button
                  onClick={save}
                  disabled={saving || !form.imageUrl}
                  style={{
                    padding: '10px 24px',
                    background: saving || !form.imageUrl
                      ? '#e5e7eb'
                      : 'var(--color-highlight)',
                    color: saving || !form.imageUrl
                      ? '#9ca3af'
                      : 'var(--color-white)',
                    border: 'none',
                    borderRadius: 'var(--border-radius)',
                    fontWeight: 700,
                    cursor: saving || !form.imageUrl
                      ? 'not-allowed'
                      : 'pointer',
                    fontSize: '0.95rem',
                    transition: 'all 0.2s',
                  }}
                >
                  {saving ? 'Saving...' : 'Add to Gallery'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Image grid */}
        {(!images || images.length === 0) && !showForm && (
          <div style={{
            textAlign: 'center',
            padding: '3rem',
            color: '#9ca3af',
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{'🖼'}</div>
            <p>No images yet. Click Add Image to upload your first one.</p>
          </div>
        )}

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
          gap: '1rem',
        }}>
          {(images || []).map(img => (
            <div
              key={img.id}
              style={{
                borderRadius: 'var(--border-radius-lg)',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-sm)',
                opacity: img.isActive ? 1 : 0.45,
                transition: 'opacity 0.2s, box-shadow 0.2s',
                border: '1px solid #e5e7eb',
                position: 'relative',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.boxShadow = 'var(--shadow-md)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
              }}
            >
              <div style={{ position: 'relative', aspectRatio: '1/1' }}>
                <img
                  src={img.imageUrl}
                  alt={img.altText || 'Gallery image'}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
                {!img.isActive && (
                  <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(255,255,255,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <span style={{
                      background: 'rgba(0,0,0,0.6)',
                      color: '#fff',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      padding: '4px 10px',
                      borderRadius: '20px',
                    }}>
                      HIDDEN
                    </span>
                  </div>
                )}
              </div>

              {img.altText && (
                <div style={{
                  padding: '6px 10px',
                  fontSize: '0.75rem',
                  color: '#6b7280',
                  background: 'var(--color-white)',
                  borderTop: '1px solid #f3f4f6',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}>
                  {img.altText}
                </div>
              )}

              <div style={{
                display: 'flex',
                gap: '4px',
                padding: '8px',
                background: 'var(--color-white)',
                borderTop: '1px solid #f3f4f6',
              }}>
                <button
                  onClick={() => toggle(img)}
                  style={{
                    flex: 1,
                    padding: '5px',
                    background: img.isActive ? '#fef2f2' : '#f0fdf4',
                    color: img.isActive ? '#dc2626' : '#16a34a',
                    border: 'none',
                    borderRadius: 'var(--border-radius-sm)',
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    transition: 'background 0.15s',
                  }}
                >
                  {img.isActive ? 'Hide' : 'Show'}
                </button>
                <button
                  onClick={() => remove(img.id)}
                  title="Delete image"
                  style={{
                    padding: '5px 10px',
                    background: '#fef2f2',
                    color: '#dc2626',
                    border: 'none',
                    borderRadius: 'var(--border-radius-sm)',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    transition: 'background 0.15s',
                  }}
                >
                  {'🗑'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminGalleryPage;