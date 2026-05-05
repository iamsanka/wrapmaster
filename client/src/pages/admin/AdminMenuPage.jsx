import React, { useState } from 'react';
import AdminLayout from '../../components/shared/AdminLayout';
import { useApi } from '../../hooks/useApi';
import { adminMenuApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import ImageUploader from '../../components/admin/ImageUploader';
import { formatPrice } from '../../utils/formatters';

const AdminMenuPage = () => {
  const { showToast } = useToast();
  const { data: categories, execute: reloadCats } = useApi(adminMenuApi.getCategories);
  const { data: items, execute: reloadItems } = useApi(adminMenuApi.getItems);
  const [showCatForm, setShowCatForm] = useState(false);
  const [showItemForm, setShowItemForm] = useState(false);
  const [catForm, setCatForm] = useState({ name: '', description: '' });
  const [itemForm, setItemForm] = useState({
    categoryId: '', name: '', description: '',
    price: '', imageUrl: '', ingredients: '', allergens: '',
  });
  const [saving, setSaving] = useState(false);

  const saveCategory = async () => {
    if (!catForm.name.trim()) { showToast('Name required', 'error'); return; }
    setSaving(true);
    try {
      await adminMenuApi.createCategory(catForm);
      showToast('Category created!');
      setCatForm({ name: '', description: '' });
      setShowCatForm(false);
      reloadCats();
    } catch { showToast('Failed to create category', 'error'); }
    finally { setSaving(false); }
  };

  const saveItem = async () => {
    if (!itemForm.name || !itemForm.price || !itemForm.categoryId) {
      showToast('Name, price and category are required', 'error'); return;
    }
    setSaving(true);
    try {
      await adminMenuApi.createItem({
        ...itemForm,
        ingredients: itemForm.ingredients.split(',').map(s => s.trim()).filter(Boolean),
        allergens: itemForm.allergens.split(',').map(s => s.trim()).filter(Boolean),
      });
      showToast('Item created! It is now live on the menu.');
      setItemForm({ categoryId:'', name:'', description:'', price:'', imageUrl:'', ingredients:'', allergens:'' });
      setShowItemForm(false);
      reloadItems();
    } catch { showToast('Failed to create item', 'error'); }
    finally { setSaving(false); }
  };

  const toggleItem = async (id, isAvailable) => {
    try {
      await adminMenuApi.updateItem(id, { isAvailable: !isAvailable });
      showToast(isAvailable ? 'Item hidden from menu' : 'Item visible on menu');
      reloadItems();
    } catch { showToast('Failed to update item', 'error'); }
  };

  const inputStyle = {
    width: '100%', padding: '8px 12px',
    border: '1.5px solid #e5e7eb',
    borderRadius: 'var(--border-radius)',
    fontSize: '0.9rem', boxSizing: 'border-box',
  };

  return (
    <AdminLayout>
      <h1 style={{ color: 'var(--color-primary)', fontWeight: 800, marginBottom: '2rem' }}>
        Menu Management
      </h1>

      {/* Categories */}
      <div style={{
        background: 'var(--color-white)', borderRadius: 'var(--border-radius-lg)',
        padding: '1.5rem', marginBottom: '2rem', boxShadow: 'var(--shadow-sm)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <h2 style={{ color: 'var(--color-primary)', margin: 0 }}>Categories</h2>
          <button onClick={() => setShowCatForm(!showCatForm)} style={addBtn}>
            + Add Category
          </button>
        </div>

        {showCatForm && (
          <div style={{
            background: 'var(--color-background)', borderRadius: 'var(--border-radius)',
            padding: '1rem', marginBottom: '1rem',
            display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '0.75rem',
            alignItems: 'end',
          }}>
            <div>
              <label style={labelStyle}>Category Name *</label>
              <input style={inputStyle} placeholder="e.g. Desserts"
                value={catForm.name}
                onChange={e => setCatForm(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div>
              <label style={labelStyle}>Description</label>
              <input style={inputStyle} placeholder="Short description"
                value={catForm.description}
                onChange={e => setCatForm(p => ({ ...p, description: e.target.value }))} />
            </div>
            <button onClick={saveCategory} disabled={saving} style={saveBtn}>
              {saving ? '...' : 'Save'}
            </button>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {(categories || []).map(cat => (
            <div key={cat.id} style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'center', padding: '10px 12px',
              background: 'var(--color-background)', borderRadius: 'var(--border-radius)',
            }}>
              <span style={{ fontWeight: 600 }}>{cat.name}</span>
              <span style={{
                fontSize: '0.8rem', color: cat.isActive ? '#16a34a' : '#dc2626',
              }}>
                {cat.isActive ? 'Active' : 'Hidden'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Menu Items */}
      <div style={{
        background: 'var(--color-white)', borderRadius: 'var(--border-radius-lg)',
        padding: '1.5rem', boxShadow: 'var(--shadow-sm)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <h2 style={{ color: 'var(--color-primary)', margin: 0 }}>Menu Items</h2>
          <button onClick={() => setShowItemForm(!showItemForm)} style={addBtn}>
            + Add Item
          </button>
        </div>

        {showItemForm && (
          <div style={{
            background: 'var(--color-background)', borderRadius: 'var(--border-radius)',
            padding: '1.25rem', marginBottom: '1.5rem',
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '0.75rem', marginBottom: '0.75rem',
            }}>
              {[
              { field: 'name', label: 'Item Name *', placeholder: 'e.g. Spicy Wrap' },
              { field: 'price', label: 'Price (euro) *', placeholder: '9.50' },
            ].map(({ field, label, placeholder }) => (
              <div key={field}>
                <label style={labelStyle}>{label}</label>
                <input style={inputStyle} placeholder={placeholder}
                  value={itemForm[field]}
                  onChange={e => setItemForm(p => ({ ...p, [field]: e.target.value }))} />
              </div>
            ))}
              <div>
                <label style={labelStyle}>Category *</label>
                <select style={inputStyle}
                  value={itemForm.categoryId}
                  onChange={e => setItemForm(p => ({ ...p, categoryId: e.target.value }))}>
                  <option value="">Select category</option>
                  {(categories || []).map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div style={{ marginBottom: '0.75rem' }}>
              <label style={labelStyle}>Description</label>
              <input style={inputStyle} placeholder="Short description of the item"
                value={itemForm.description}
                onChange={e => setItemForm(p => ({ ...p, description: e.target.value }))} />
            </div>

            <div style={{ marginBottom: '0.75rem' }}>
              <ImageUploader
                label="Item Image"
                currentUrl={itemForm.imageUrl}
                onUpload={(url) => setItemForm(p => ({ ...p, imageUrl: url }))}
              />
            </div>

            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem',
              marginBottom: '1rem',
            }}>
              <div>
                <label style={labelStyle}>Ingredients (comma separated)</label>
                <input style={inputStyle} placeholder="Chicken, Lettuce, Tomato"
                  value={itemForm.ingredients}
                  onChange={e => setItemForm(p => ({ ...p, ingredients: e.target.value }))} />
              </div>
              <div>
                <label style={labelStyle}>Allergens (comma separated)</label>
                <input style={inputStyle} placeholder="Gluten, Dairy"
                  value={itemForm.allergens}
                  onChange={e => setItemForm(p => ({ ...p, allergens: e.target.value }))} />
              </div>
            </div>
            <button onClick={saveItem} disabled={saving} style={saveBtn}>
              {saving ? 'Saving...' : 'Create Item'}
            </button>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {(items || []).map(item => (
            <div key={item.id} style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'center', padding: '12px',
              background: 'var(--color-background)',
              borderRadius: 'var(--border-radius)',
              opacity: item.isAvailable ? 1 : 0.6,
            }}>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                {item.imageUrl && (
                  <img src={item.imageUrl} alt={item.name}
                    style={{ width: '48px', height: '48px', objectFit: 'cover',
                      borderRadius: '6px' }} />
                )}
                <div>
                  <div style={{ fontWeight: 600 }}>{item.name}</div>
                  <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                    {formatPrice(item.price)}
                  </div>
                </div>
              </div>
              <button
                onClick={() => toggleItem(item.id, item.isAvailable)}
                style={{
                  padding: '6px 14px',
                  background: item.isAvailable ? '#fef2f2' : '#f0fdf4',
                  color: item.isAvailable ? '#dc2626' : '#16a34a',
                  border: 'none', borderRadius: '6px',
                  cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem',
                }}
              >
                {item.isAvailable ? 'Hide' : 'Show'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
};

const addBtn = {
  background: 'var(--color-primary)', color: 'var(--color-white)',
  border: 'none', borderRadius: 'var(--border-radius)',
  padding: '8px 16px', cursor: 'pointer', fontWeight: 600,
  fontSize: '0.9rem',
};

const saveBtn = {
  background: 'var(--color-highlight)', color: 'var(--color-white)',
  border: 'none', borderRadius: 'var(--border-radius)',
  padding: '8px 20px', cursor: 'pointer', fontWeight: 700,
  whiteSpace: 'nowrap',
};

const labelStyle = {
  display: 'block', fontWeight: 600,
  fontSize: '0.8rem', marginBottom: '4px',
  color: 'var(--color-primary)',
};

export default AdminMenuPage;