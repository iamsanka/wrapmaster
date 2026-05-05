import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('wm_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (
      error.response?.status === 401 &&
      window.location.pathname !== '/admin/login'
    ) {
      localStorage.removeItem('wm_token');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  getMe: () => api.get('/auth/me'),
};

export const menuApi = {
  getCategories: () => api.get('/menu/categories'),
  getItems: (slug) =>
    api.get('/menu/items', { params: slug ? { category: slug } : {} }),
};

export const ordersApi = {
  create: (data) => api.post('/orders', data),
  getByReference: (ref) => api.get(`/orders/${ref}`),
};

export const paymentsApi = {
  createIntent: (amount) => api.post('/payments/create-intent', { amount }),
};

export const publicApi = {
  getNotifications: () => api.get('/public/notifications'),
  getOpeningHours: () => api.get('/public/opening-hours'),
  getGallery: () => api.get('/public/gallery'),
};

export const adminMenuApi = {
  getCategories: () => api.get('/admin/menu/categories'),
  createCategory: (d) => api.post('/admin/menu/categories', d),
  updateCategory: (id, d) => api.patch(`/admin/menu/categories/${id}`, d),
  getItems: () => api.get('/admin/menu/items'),
  createItem: (d) => api.post('/admin/menu/items', d),
  updateItem: (id, d) => api.patch(`/admin/menu/items/${id}`, d),
  deleteItem: (id) => api.delete(`/admin/menu/items/${id}`),
};

export const adminOrdersApi = {
  getAll: (params) => api.get('/admin/orders', { params }),
  updateStatus: (id, status) =>
    api.patch(`/admin/orders/${id}/status`, { status }),
  markCollected: (id) =>
    api.patch(`/admin/orders/${id}/collected`),
  getDailyStats: () =>
    api.get('/admin/orders/stats/daily'),
};


export const adminStaffApi = {
  getAll: () => api.get('/admin/staff'),
  create: (d) => api.post('/admin/staff', d),
  update: (id, d) => api.patch(`/admin/staff/${id}`, d),
};

export const adminNotificationsApi = {
  getAll: () => api.get('/admin/notifications'),
  update: (id, d) => api.patch(`/admin/notifications/${id}`, d),
};

export const adminOpeningHoursApi = {
  getAll: () => api.get('/admin/opening-hours'),
  updateRegular: (days) => api.put('/admin/opening-hours/regular', { days }),
  addSpecial: (d) => api.post('/admin/opening-hours/special', d),
  deleteSpecial: (id) => api.delete(`/admin/opening-hours/special/${id}`),
};

export const adminGalleryApi = {
  getAll: () => api.get('/admin/gallery'),
  add: (d) => api.post('/admin/gallery', d),
  update: (id, d) => api.patch(`/admin/gallery/${id}`, d),
  remove: (id) => api.delete(`/admin/gallery/${id}`),
};

export const adminReportsApi = {
  getSummary: () => api.get('/admin/reports/summary'),
  closeDay: (notes) => api.post('/admin/reports/close', { notes }),
  getHistory: () => api.get('/admin/reports/history'),
  getByDate: (date) => api.get(`/admin/reports/history/${date}`),
};
