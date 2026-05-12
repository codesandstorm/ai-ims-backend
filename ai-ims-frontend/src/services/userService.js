import api from './api';

export const userService = {
  async getAll() {
    const response = await api.get('/user');
    return response.data;
  },

  async getRoles() {
    const response = await api.get('/user/roles');
    return response.data;
  },

  async create(data) {
    const response = await api.post('/user', data);
    return response.data;
  },

  async setStatus(userId, isActive) {
    const response = await api.patch(`/user/${userId}/status`, { isActive });
    return response.data;
  },
};
