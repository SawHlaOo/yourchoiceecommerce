import { api } from './client';

export const authApi = {
  login: (payload) => api.request('/login', { method: 'POST', body: payload, auth: false }),
  adminLogin: (payload) => api.request('/admin/login', { method: 'POST', body: payload, auth: false }),
  register: (payload) => api.request('/users', { method: 'POST', body: payload, auth: false }),
  listUsers: () => api.request('/users'),
  verify: () => api.request('/verify'),
  deleteUser: (id) => api.request(`/users/${id}`, { method: 'DELETE' }),
};
