import api from './api';

export const alertService = {
  async getAlerts() {
    const response = await api.get('/alert');
    return response.data;
  },

  async getUnreadCount() {
    const response = await api.get('/alert/count');
    return response.data;
  },

  async markAsRead(alertId) {
    const response = await api.patch(`/alert/${alertId}/read`);
    return response.data;
  },

  async markAllAsRead() {
    const response = await api.patch('/alert/read-all');
    return response.data;
  },
};
