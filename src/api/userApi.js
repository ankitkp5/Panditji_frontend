import api from './client';

/** Sirf Admin */
export const userApi = {
  search: (params) => api.get('/api/users', { params }).then((r) => r.data),
  stats: () => api.get('/api/users/stats').then((r) => r.data),
  setActive: (id, isActive) => api.put(`/api/users/${id}/active`, { isActive }).then((r) => r.data)
};
