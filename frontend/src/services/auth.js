// src/services/authService.js
import api, { clearTokens, storeTokens } from './api';

const authService = {
  async login(username, password) {
    if (!username || !password) {
      throw new Error('Username and password are required');
    }
    try {
      const { data, message: successMessage } = await api.post('/auth/login', { username, password }).then(res => ({
        data: res.data,
        message: res.data.message || 'Login successful'
      }));
      if (!data.accessToken) throw new Error('Token not received');
      // Do not store tokens here; let the Login page handle it
      // Return both the success message and all data (including tokens and user)
      return {
        successMessage,
        data
      };
    } catch (error) {
      const status = error.response?.status;
      const message = error.response?.data?.message || error.message;
      switch (status) {
        case 400:
          throw new Error(message || 'Bad request');
        case 401:
          throw new Error('Invalid credentials');
        case 404:
          throw new Error('Login endpoint not found');
        default:
          throw new Error(message);
      }
    }
  },

  async register(username, email, password, role = 'user') {
    try {
      const { data } = await api.post('/auth/register', { username, email, password, role });
      // Assume registration returns a similar structure as login
      if (!data.accessToken) throw new Error('Registration failed');
      storeTokens({ token: data.accessToken, refreshToken: data.refreshToken });
      return data.user;
    } catch (error) {
      const status = error.response?.status;
      const message = error.response?.data?.message || error.message;
      throw new Error(status === 400 ? message : 'Registration failed');
    }
  },

  async loginWithGoogle(credential) {
    try {
      const { data } = await api.post('/auth/google', { credential });
      if (!data.accessToken) throw new Error('Google login failed');
      storeTokens({ token: data.accessToken, refreshToken: data.refreshToken });
      return data.user;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      throw new Error(message);
    }
  },
  setAuthHeader(token) {
    if (token) {
      api.defaults.headers.common['Authorization'] = token;
    } else {
      delete api.defaults.headers.common['Authorization'];
    }
  },

  logout() {
    clearTokens();
    window.location.href = '/login';
  },

  async verifyToken(token) {
    return api.post('/auth/verify-token', { token });
  },

  async refreshToken(refreshToken) {
    const { data } = await api.post('/auth/refresh-token', { refreshToken });
    storeTokens({ token: data.accessToken, refreshToken: data.refreshToken });
    return data.user;
  },

  isAuthenticated() {
    const token = localStorage.getItem('jwt_token');
    if (!token) return false;
    try {
      const { exp } = JSON.parse(atob(token.split('.')[1]));
      return Date.now() < exp * 1000;
    } catch {
      return false;
    }
  },

  clearTokens
};

export default authService;
