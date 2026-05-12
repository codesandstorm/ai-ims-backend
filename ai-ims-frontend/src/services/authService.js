import api from './api';

export const authService = {
  async login(email, password) {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  logout() {
    localStorage.removeItem('aiims_token');
    localStorage.removeItem('aiims_user');
  },

  getToken() {
    return localStorage.getItem('aiims_token');
  },

  isAuthenticated() {
    return !!localStorage.getItem('aiims_token');
  },

  setToken(token) {
    localStorage.setItem('aiims_token', token);
  },
};
