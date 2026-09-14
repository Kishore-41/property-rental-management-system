import api from './api';

export const paymentService = {
  submitPayment: (data) => {
    return api.post('/payments', data);
  },

  getMyPayments: (params = {}) => {
    return api.get('/payments/my-payments', { params });
  },

  getAgreementPayments: (agreementId) => {
    return api.get(`/payments/agreement/${agreementId}`);
  },

  getOwnerLedger: (params = {}) => {
    return api.get('/payments/owner-ledger', { params });
  },
};
