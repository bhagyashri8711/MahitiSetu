import api from './api';

export const complaintService = {
  // File a complaint with Cloudinary attachments
  fileComplaint: async (formData) => {
    const response = await api.post('/complaints', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Public: Track grievance status by tracking ID
  track: async (trackingId) => {
    const response = await api.get(`/complaints/track/${trackingId}`);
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

