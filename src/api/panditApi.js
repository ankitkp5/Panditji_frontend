import api from './client';

export const panditApi = {
  // Pandit ji
  getMine: () => api.get('/api/pandits/me').then((r) => (r.status === 204 ? null : r.data)),
  saveMine: (data) => api.put('/api/pandits/me', data).then((r) => r.data),
  setAvailability: (isAvailable) => api.put('/api/pandits/me/availability', { isAvailable }).then((r) => r.data),
  // Admin
  stats: () => api.get('/api/pandits/stats').then((r) => r.data),
  search: (params) => api.get('/api/pandits', { params }).then((r) => r.data),
  verify: (id, isVerified) => api.put(`/api/pandits/${id}/verify`, { isVerified }).then((r) => r.data)
};
