import api from './api';

export const warehouseService = {
  async getAll() {
    const response = await api.get('/warehouse');
    return response.data;
  },

  async getZones() {
    const response = await api.get('/warehouse/zones');
    return response.data;
  },

  async getLocationsByZone(zoneId) {
    const response = await api.get(`/warehouse/zones/${zoneId}/locations`);
    return response.data;
  },

  async getLocations() {
    const response = await api.get('/warehouse/locations');
    return response.data;
  },
};
