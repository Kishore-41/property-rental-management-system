import api from './api';

export const propertyService = {
  searchProperties: (params = {}) => {
    return api.get('/properties', { params });
  },

  getPropertyById: (id) => {
    return api.get(`/properties/${id}`);
  },

  getMyProperties: (params = {}) => {
    return api.get('/properties/my-properties', { params });
  },

  createProperty: (data) => {
    return api.post('/properties', data);
  },

  updateProperty: (id, data) => {
    return api.put(`/properties/${id}`, data);
  },

  deleteProperty: (id) => {
    return api.delete(`/properties/${id}`);
  },

  updatePropertyStatus: (id, status) => {
    return api.patch(`/properties/${id}/status`, null, { params: { status } });
  },
};
