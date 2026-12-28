import { api } from './client';

export const hairstyleApi = {
  list: (params = {}) => {
    const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value));
    return api.request(`/hairstyles${query.size ? `?${query}` : ''}`);
  },
  listAdmin: () => api.request('/admin/hairstyles'),
  create: (payload) => api.request('/admin/hairstyles', { method: 'POST', body: payload }),
  update: (id, payload) => api.request(`/admin/hairstyles/${id}`, { method: 'PATCH', body: payload }),
  remove: (id) => api.request(`/admin/hairstyles/${id}`, { method: 'DELETE' }),
};
