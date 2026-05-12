import api from './api';

export const purchaseOrderService = {
  async getAll() {
    const response = await api.get('/purchase-orders');
    return response.data;
  },

  async getById(id) {
    const response = await api.get(`/purchase-orders/${id}`);
    return response.data;
  },

  async create(data) {
    const response = await api.post('/purchase-orders', data);
    return response.data;
  },

  async markReceived(id, userId) {
    const response = await api.patch(`/purchase-orders/${id}/receive`, { userId });
    return response.data;
  },
};
