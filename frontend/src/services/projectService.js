import api from './api';

export const projectService = {
  // Fetch public development projects with filters
  getAll: async (params = {}) => {
    const response = await api.get('/projects', { params });
    return response.data;
  },

  // Fetch project details by ID or Project Code
  getById: async (id) => {
    const response = await api.get(`/projects/${id}`);
    return response.data;
  },

  // Create project (Official/Admin)
  create: async (projectData) => {
    const response = await api.post('/projects', projectData);
    return response.data;
  },

  // Update project details (Official/Admin)
  update: async (id, projectData) => {
    const response = await api.put(`/projects/${id}`, projectData);
    return response.data;
  },

  // Upload site progress photos to Cloudinary
  uploadPhotos: async (id, formData) => {
    const response = await api.post(`/projects/${id}/photos`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Upload sanction orders and tender documents to Cloudinary
  uploadDocuments: async (id, formData) => {
    const response = await api.post(`/projects/${id}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
};

