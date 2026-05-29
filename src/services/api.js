import axios from 'axios';

// =======================
// BASE URL (ENV + FALLBACK EKS BACKEND)
// =======================
const BASE_URL =
  import.meta.env.VITE_API_URL ||
  'http://aae4e6d5a780947ddb6397f2b44682e7-de82751ee3176ae3.elb.ap-southeast-1.amazonaws.com/api';

console.log('🔥 API BASE URL =', BASE_URL);

// =======================
// AXIOS INSTANCE
// =======================
export const api = axios.create({
  baseURL: BASE_URL,

  // ✅ FIX UTAMA (dari 15000 → 30000)
  timeout: 30000,

  // 🟡 OPTIONAL FIX (biar error tidak false timeout / lebih stabil)
  validateStatus: function (status) {
    return status >= 200 && status < 500;
  },

  headers: {
    'Content-Type': 'application/json'
  }
});

// =======================
// AUTH TOKEN HANDLER
// =======================
export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
};

// =======================
// REQUEST INTERCEPTOR
// =======================
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nadi_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// =======================
// RESPONSE INTERCEPTOR (DEBUG ERROR)
// =======================
api.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error('❌ API ERROR:', {
      message: err.message,
      status: err.response?.status,
      data: err.response?.data
    });

    return Promise.reject(err);
  }
);

// =======================
// AUTH SERVICE
// =======================
export const authService = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  adminLogin: (payload) => api.post('/auth/admin/login', payload),
  me: () => api.get('/auth/me')
};

// =======================
// HEALTH SERVICE
// =======================
export const healthService = {
  list: (params) => api.get('/health-records', { params }),
  create: (payload) => api.post('/health-records', payload),
  update: (id, payload) => api.put(`/health-records/${id}`, payload),
  remove: (id) => api.delete(`/health-records/${id}`)
};

// =======================
// ARTICLE SERVICE
// =======================
export const articleService = {
  list: () => api.get('/articles'),
  detail: (slug) => api.get(`/articles/${slug}`),
  create: (payload) => api.post('/articles', payload),
  update: (id, payload) => api.put(`/articles/${id}`, payload),
  remove: (id) => api.delete(`/articles/${id}`)
};

// =======================
// ADMIN SERVICE
// =======================
export const adminService = {
  dashboard: () => api.get('/admin/dashboard'),
  users: () => api.get('/admin/users'),
  updateUserRole: (id, payload) =>
    api.patch(`/admin/users/${id}/role`, payload),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  userHealthRecords: (id, params) =>
    api.get(`/admin/users/${id}/health-records`, { params }),
  healthRecords: (params) => api.get('/admin/health-records', { params }),
  articles: () => api.get('/admin/articles')
};