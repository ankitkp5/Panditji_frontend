import api from './client';

export const pujaApi = {
  list: (search) => api.get('/api/pujas', { params: { search } }).then((r) => r.data),
  listAll: () => api.get('/api/pujas', { params: { all: true } }).then((r) => r.data), // admin
  get: (id) => api.get(`/api/pujas/${id}`).then((r) => r.data),
  create: (data) => api.post('/api/pujas', data).then((r) => r.data),
  update: (id, data) => api.put(`/api/pujas/${id}`, data).then((r) => r.data),
  deactivate: (id) => api.delete(`/api/pujas/${id}`)
};
