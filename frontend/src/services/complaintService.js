import api from './api';

export const complaintService = {
  // File a complaint with Cloudinary attachments
  fileComplaint: async (formData) => {
    const response = await api.post('/complaints', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Public: Track complaint status by tracking ID
  track: async (trackingId) => {
    const response = await api.get(`/complaints/track/${encodeURIComponent(trackingId)}`);
    return response.data;
  },

  // Public: List real complaints where action has been taken / resolved
  getActionTaken: async () => {
    const response = await api.get('/complaints/action-taken');
    return response.data;
  },

  // Public: Search complaints by Tracking ID, Project Code, or Project Title
  search: async (q) => {
    const response = await api.get('/complaints/search', { params: { q } });
    return response.data;
  },

  // Get complaints list (Officer/Admin)
  getAll: async (params = {}) => {
    const response = await api.get('/complaints', { params });
    return response.data;
  },

  // Update status / report investigation (Officer/Admin)
  updateStatus: async (id, statusData) => {
    const response = await api.put(`/complaints/${id}/status`, statusData);
    return response.data;
  },
};

