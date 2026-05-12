import api from './api';

export const analyticsService = {
  async getDeadStockItems(days = 90) {
    const response = await api.get(`/analytics/deadstock/${days}`);
    return response.data;
  },

  async getLowStockItems() {
    const response = await api.get('/analytics/low-stock');
    return response.data;
  },

  async generateReorderSuggestions() {
    const response = await api.post('/analytics/generate-reorder');
    return response.data;
  },

  async getForecast(itemId) {
    const response = await api.get(`/analytics/forecast/${itemId}`);
    return response.data;
  },

  async getTrends(itemId) {
    const response = await api.get(`/analytics/trends/${itemId}`);
    return response.data;
  },

  async getDashboardSummary() {
    const response = await api.get('/analytics/dashboard-summary');
    return response.data;
  },
};
