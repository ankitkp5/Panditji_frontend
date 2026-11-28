import api from './client';

export const locationApi = {
  check: (pincode, source = 'Check') => api.get('/api/locations/check', { params: { pincode, source } }).then((r) => r.data),
  cities: (activeOnly = false) => api.get('/api/locations/cities', { params: { activeOnly } }).then((r) => r.data),
  // Admin
  createCity: (data) => api.post('/api/locations/cities', data).then((r) => r.data),
  setCityActive: (id, isActive) => api.put(`/api/locations/cities/${id}/active`, { isActive }).then((r) => r.data),
  areas: (cityId) => api.get('/api/locations/areas', { params: { cityId } }).then((r) => r.data),
  createArea: (data) => api.post('/api/locations/areas', data).then((r) => r.data),
  setAreaActive: (id, isActive) => api.put(`/api/locations/areas/${id}/active`, { isActive }).then((r) => r.data),
  demand: (days = 30) => api.get('/api/locations/demand', { params: { days } }).then((r) => r.data),
  summary: () => api.get('/api/locations/summary').then((r) => r.data)
};
