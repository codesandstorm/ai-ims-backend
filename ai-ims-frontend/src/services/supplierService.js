import api from './api';

export const supplierService = {
  async getAll() {
    const response = await api.get('/supplier');
    return response.data;
  },

  async getById(id) {
    const response = await api.get(`/supplier/${id}`);
    return response.data;
  },

  async create(data) {
    const response = await api.post('/supplier', data);
    return response.data;
  },
};
