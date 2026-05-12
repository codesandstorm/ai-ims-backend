import api from './api';

export const inventoryService = {
  async getAllItems() {
    const response = await api.get('/inventory/items');
    return response.data;
  },

  async getStockByItem(itemId) {
    const response = await api.get(`/inventory/item/${itemId}`);
    return response.data;
  },

  async getItemDetail(itemId) {
    const response = await api.get(`/inventory/item/${itemId}/detail`);
    return response.data;
  },

  async getAllTransactions() {
    const response = await api.get('/inventory/transactions');
    return response.data;
  },

  async getLocations() {
    const response = await api.get('/inventory/locations');
    return response.data;
  },

  async stockIn(data) {
    const response = await api.post('/inventory/stock-in', data);
    return response.data;
  },

  async stockOut(data) {
    const response = await api.post('/inventory/stock-out', data);
    return response.data;
  },

  async transfer(data) {
    const response = await api.post('/inventory/transfer', data);
    return response.data;
  },

  async processReturn(data) {
    const response = await api.post('/inventory/return', data);
    return response.data;
  },

  async refreshBarcode(itemId) {
    const response = await api.put(`/inventory/item/${itemId}/barcode`);
    return response.data;
  },
};
