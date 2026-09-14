import api from './api';

export const rentalService = {
  submitRentalRequest: (data) => {
    return api.post('/rental-requests', data);
  },

  getMyRequests: () => {
    return api.get('/rental-requests/my-requests');
  },

  getRequestsForProperty: (propertyId) => {
    return api.get(`/rental-requests/property/${propertyId}`);
  },

  approveRequest: (id) => {
    return api.post(`/rental-requests/${id}/approve`);
  },

  rejectRequest: (id) => {
    return api.post(`/rental-requests/${id}/reject`);
  },

  cancelRequest: (id) => {
    return api.post(`/rental-requests/${id}/cancel`);
  },

  getMyAgreements: () => {
    return api.get('/agreements');
  },

  getAgreementById: (id) => {
    return api.get(`/agreements/${id}`);
  },

  terminateAgreement: (id, reason) => {
    return api.post(`/agreements/${id}/terminate`, { reason });
  },
};
