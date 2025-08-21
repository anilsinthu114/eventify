// src/services/api.js
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Token utils
// Use sessionStorage for tokens and set cookies for refreshToken

// Helper to set a cookie
function setCookie(name, value, days = 7) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Strict`;
}

// Helper to get a cookie
function getCookie(name) {
  return document.cookie
    .split('; ')
    .find(row => row.startsWith(name + '='))
    ?.split('=')[1] || '';
}

export const getToken = () => sessionStorage.getItem('jwt_token');
export const getRefreshToken = () => getCookie('refreshToken');

export const storeTokens = ({ token, refreshToken }) => {
  sessionStorage.setItem('jwt_token', token);
  setCookie('refreshToken', refreshToken);
  api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
};

export const clearTokens = () => {
  sessionStorage.removeItem('jwt_token');
  // Remove refreshToken cookie
  document.cookie = 'refreshToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Strict';
  delete api.defaults.headers.common['Authorization'];
};

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response && [400, 401, 404].includes(error.response.status)) {
      console.error(
        `[API Error] ${error.response.status} on ${originalRequest?.url}:`,
        error.response.data
      );
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = getRefreshToken();
        if (!refreshToken) throw new Error('No refresh token');

        const { data } = await axios.post(`${API_URL}/auth/refresh-token`, { refreshToken });
        storeTokens({ token: data.token, refreshToken: data.refreshToken });
        originalRequest.headers.Authorization = `Bearer ${data.token}`;
        return api(originalRequest);
      } catch (refreshErr) {
        clearTokens();
        window.location.href = '/login?session=expired';
        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(error);
  }
);

export default api;