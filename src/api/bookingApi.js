import api from './client';

export const bookingApi = {
  timeSlots: () => api.get('/api/bookings/time-slots').then((r) => r.data),
  // Customer
  create: (data) => api.post('/api/bookings', data).then((r) => r.data),
  my: () => api.get('/api/bookings/my').then((r) => r.data),
  cancel: (id, reason) => api.put(`/api/bookings/${id}/cancel`, { reason }).then((r) => r.data),
  // Pandit
  panditList: () => api.get('/api/bookings/pandit').then((r) => r.data),
  openRequests: () => api.get('/api/bookings/open').then((r) => r.data),
  claim: (id) => api.put(`/api/bookings/${id}/claim`).then((r) => r.data),
  panditAction: (id, action, note) => api.put(`/api/bookings/${id}/pandit-action`, { action, note }).then((r) => r.data),
  // Admin
  search: (params) => api.get('/api/bookings', { params }).then((r) => r.data),
  assign: (id, panditId) => api.put(`/api/bookings/${id}/assign`, { panditId }).then((r) => r.data),
  stats: () => api.get('/api/bookings/stats').then((r) => r.data),
  cityStats: () => api.get('/api/bookings/stats/by-city').then((r) => r.data)
};
