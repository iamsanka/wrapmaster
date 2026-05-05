import React, { useState, useRef } from 'react';

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

const ImageUploader = ({ currentUrl, onUpload, label = 'Item Image' }) => {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(currentUrl || null);
  const [error, setError] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  const uploadToCloudinary = async (file) => {
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('Only JPG, PNG and WebP images are allowed.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be smaller than 5MB.');
      return;
    }

    setError(null);
    setUploading(true);

    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', UPLOAD_PRESET);
      formData.append('folder', 'wrapmaster');

      const res = await fetch(
        'https://api.cloudinary.com/v1_1/' + CLOUD_NAME + '/image/upload',
        { method: 'POST', body: formData }
      );

      if (!res.ok) throw new Error('Upload failed');

      const data = await res.json();
      const url = data.secure_url;

      setPreview(url);
      onUpload(url);
    } catch (err) {
      setError('Upload failed. Please try again.');
      setPreview(currentUrl || null);
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) uploadToCloudinary(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) uploadToCloudinary(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleRemove = () => {
    setPreview(null);
    onUpload('');
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div>
      <label style={{
        display: 'block',
        fontWeight: 600,
        fontSize: '0.8rem',
        marginBottom: '8px',
        color: 'var(--color-primary)',
      }}>
        {label}
      </label>

      {preview ? (
        <div style={{
          position: 'relative',
          display: 'inline-block',
        }}>
          <img
            src={preview}
            alt="Preview"
            style={{
              width: '160px',
              height: '120px',
              objectFit: 'cover',
              borderRadius: 'var(--border-radius)',
              border: '2px solid #e5e7eb',
              display: 'block',
            }}
          />
          {uploading && (
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0,0,0,0.5)',
              borderRadius: 'var(--border-radius)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              gap: '6px',
            }}>
              <div style={{
                width: '28px',
                height: '28px',
                border: '3px solid rgba(255,255,255,0.3)',
                borderTop: '3px solid #fff',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite',
              }} />
              <span style={{
                color: '#fff',
                fontSize: '0.75rem',
                fontWeight: 600,
              }}>
                Uploading...
              </span>
              <style>{'@keyframes spin { to { transform: rotate(360deg); } }'}</style>
            </div>
          )}
          {!uploading && (
            <div style={{
              position: 'absolute',
              top: '4px',
              right: '4px',
              display: 'flex',
              gap: '4px',
            }}>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                title="Change image"
                style={{
                  background: 'var(--color-primary)',
                  border: 'none',
                  borderRadius: '4px',
                  color: '#fff',
                  width: '26px',
                  height: '26px',
                  cursor: 'pointer',
                  fontSize: '0.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {'✎'}
              </button>
              <button
                type="button"
                onClick={handleRemove}
                title="Remove image"
                style={{
                  background: '#dc2626',
                  border: 'none',
                  borderRadius: '4px',
                  color: '#fff',
                  width: '26px',
                  height: '26px',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {'✕'}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div
          onClick={() => !uploading && inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          style={{
            width: '100%',
            minHeight: '120px',
            border: '2px dashed ' + (dragOver ? 'var(--color-highlight)' : '#d1d5db'),
            borderRadius: 'var(--border-radius)',
            background: dragOver ? 'rgba(232,108,58,0.05)' : 'var(--color-background)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: uploading ? 'not-allowed' : 'pointer',
            gap: '8px',
            transition: 'all 0.2s',
            padding: '1rem',
          }}
        >
          {uploading ? (
            <>
              <div style={{
                width: '32px',
                height: '32px',
                border: '3px solid #e5e7eb',
                borderTop: '3px solid var(--color-highlight)',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite',
              }} />
              <span style={{ color: '#6b7280', fontSize: '0.85rem' }}>
                Uploading...
              </span>
              <style>{'@keyframes spin { to { transform: rotate(360deg); } }'}</style>
            </>
          ) : (
            <>
              <span style={{ fontSize: '2rem' }}>{'🖼'}</span>
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  fontWeight: 600,
                  color: 'var(--color-primary)',
                  fontSize: '0.9rem',
                }}>
                  Click to upload or drag and drop
                </div>
                <div style={{ color: '#9ca3af', fontSize: '0.8rem', marginTop: '2px' }}>
                  JPG, PNG, WebP — max 5MB
                </div>
              </div>
            </>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />

      {error && (
        <p style={{
          color: '#dc2626',
          fontSize: '0.8rem',
          marginTop: '6px',
        }}>
          {error}
        </p>
      )}
    </div>
  );
};

export default ImageUploader;