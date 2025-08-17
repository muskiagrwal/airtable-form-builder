import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth headers if needed
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle common errors
    if (error.response?.status === 401) {
      // Handle unauthorized - could redirect to login
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth Service
export const authService = {
  getAirtableAuthUrl: () => api.get('/auth/airtable'),
  getAuthStatus: () => api.get('/auth/status'),
  getCurrentUser: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
};

// Forms Service
export const formsService = {
  getForms: () => api.get('/api/forms'),
  getForm: (id) => api.get(`/api/forms/${id}`),
  getPublicForm: (slug) => api.get(`/api/forms/public/${slug}`),
  createForm: (data) => api.post('/api/forms', data),
  updateForm: (id, data) => api.put(`/api/forms/${id}`, data),
  deleteForm: (id) => api.delete(`/api/forms/${id}`),
  submitForm: (slug, data) => api.post(`/api/forms/${slug}/submit`, data),
  getFormResponses: (id, params = {}) => api.get(`/api/forms/${id}/responses`, { params }),
};

// Airtable Service
export const airtableService = {
  getBases: () => api.get('/api/airtable/bases'),
  getTables: (baseId) => api.get(`/api/airtable/bases/${baseId}/tables`),
  getFields: (baseId, tableId) => api.get(`/api/airtable/bases/${baseId}/tables/${tableId}/fields`),
  createRecord: (baseId, tableId, fields) => api.post(`/api/airtable/bases/${baseId}/tables/${tableId}/records`, { fields }),
  validateFields: (data) => api.post('/api/airtable/validate-fields', data),
};

export default api;
