import api from './client';

export const authApi = {
  login: (phoneOrEmail, password) => api.post('/api/auth/login', { phoneOrEmail, password }).then((r) => r.data),
  register: (data) => api.post('/api/auth/register', data).then((r) => r.data),
  me: () => api.get('/api/auth/me').then((r) => r.data)
};
