import api from './client';

export const authApi = {
  login: (phoneOrEmail, password) => api.post('/api/auth/login', { phoneOrEmail, password }).then((r) => r.data),
  register: (data) => api.post('/api/auth/register', data).then((r) => r.data),
  me: () => api.get('/api/auth/me').then((r) => r.data),
  // Email verify (login ke baad)
  setEmail: (email) => api.put('/api/auth/email', { email }).then((r) => r.data),
  sendEmailOtp: () => api.post('/api/auth/email/send-otp').then((r) => r.data),
  verifyEmail: (code) => api.post('/api/auth/email/verify', { code }).then((r) => r.data),
  // Forgot password (login ke bina)
  forgotPassword: (phoneOrEmail) => api.post('/api/auth/forgot-password', { phoneOrEmail }).then((r) => r.data),
  resetPassword: (phoneOrEmail, code, newPassword) =>
    api.post('/api/auth/reset-password', { phoneOrEmail, code, newPassword }).then((r) => r.data)
};
