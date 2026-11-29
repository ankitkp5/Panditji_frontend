import axios from 'axios';

/** Ek hi axios instance — sab requests API Gateway par jaati hain. */
const defaultApiUrl = import.meta.env.PROD
  ? 'https://pandit.somee.com'
  : 'http://localhost:5000';

export const API_URL = import.meta.env.VITE_API_URL || defaultApiUrl;

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000
});

// Har request me JWT token lagao
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pj_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Token expire ho gaya (401) to logout karke login page par bhejo
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem('pj_token')) {
      localStorage.removeItem('pj_token');
      localStorage.removeItem('pj_user');
      window.location.href = '/login?expired=1';
    }
    return Promise.reject(err);
  }
);

/** Backend ke error ko seedha padhne layak message me badlo */
export function getErrorMessage(err) {
  const data = err?.response?.data;
  if (data?.errors) return Object.values(data.errors).flat().join(' ');
  if (data?.title) return data.title;
  let en = false;
  try { en = localStorage.getItem('panditji.lang') === 'en'; } catch { /* ignore */ }
  if (!err?.response) {
    return en ? 'Could not connect to the server. Please check that the backend is running.'
              : 'सर्वर से कनेक्ट नहीं हो पाया। कृपया जाँचें कि बैकएंड चल रहा है।';
  }
  return en ? 'Something went wrong. Please try again.' : 'कुछ गड़बड़ हो गई। कृपया दोबारा कोशिश करें।';
}

export default api;
