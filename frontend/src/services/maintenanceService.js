import api from './api';

export const maintenanceService = {
  createTicket: (data) => {
    return api.post('/maintenance', data);
  },

  getMyTickets: (params = {}) => {
    return api.get('/maintenance/my-tickets', { params });
  },

  getTicketsForProperty: (propertyId, params = {}) => {
    return api.get(`/maintenance/property/${propertyId}`, { params });
  },

  getTicketsForOwner: (params = {}) => {
    return api.get('/maintenance/owner-tickets', { params });
  },

  getTicketById: (id) => {
    return api.get(`/maintenance/${id}`);
  },

  updateTicketStatus: (id, data) => {
    return api.patch(`/maintenance/${id}/status`, data);
  },
};
