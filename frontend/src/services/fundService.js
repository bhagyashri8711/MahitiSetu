import api from './api';

export const fundService = {
  // Get all fund allocations
  getAll: async (params = {}) => {
    const response = await api.get('/funds', { params });
    return response.data;
  },

  // Record fund disbursement (Officer/Admin/Auditor)
  disburse: async (fundData) => {
    const response = await api.post('/funds/disburse', fundData);
    return response.data;
  },

  // Get transparency overview stats
  getTransparencyStats: async () => {
    const response = await api.get('/analytics/transparency');
    return response.data;
  },

  // Get security & administrative audit trail logs (Official/Admin/Auditor)
  getAuditLogs: async (limit = 40) => {
    const response = await api.get('/analytics/audit-logs', { params: { limit } });
    return response.data;
  },
};

