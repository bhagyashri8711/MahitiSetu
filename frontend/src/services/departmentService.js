import api from './api';
import { dummyDepartments, dummyProjects } from '../data/dummyData';

export const departmentService = {
  getAll: async (params = {}) => {
    try {
      const response = await api.get('/departments', { params });
      return response.data;
    } catch (err) {
      // Offline / fallback mode
      let filtered = [...dummyDepartments];

      if (params.search) {
        const s = params.search.toLowerCase().trim();
        filtered = filtered.filter(
          (d) =>
            d.name.toLowerCase().includes(s) ||
            d.code.toLowerCase().includes(s) ||
            d.ministry.toLowerCase().includes(s) ||
            (d.category && d.category.toLowerCase().includes(s)) ||
            (d.description && d.description.toLowerCase().includes(s))
        );
      }

      if (params.category && params.category !== 'All') {
        filtered = filtered.filter(
          (d) => d.category && d.category.toLowerCase() === params.category.toLowerCase()
        );
      }

      return {
        success: true,
        data: filtered,
        pagination: { total: filtered.length },
      };
    }
  },

  getById: async (id) => {
    try {
      const response = await api.get(`/departments/${id}`);
      return response.data;
    } catch (err) {
      const cleanId = (id || '').toUpperCase();
      const department = dummyDepartments.find(
        (d) => d._id === id || d.code.toUpperCase() === cleanId
      );

      const projects = dummyProjects.filter(
        (p) =>
          p.department?._id === department?._id ||
          p.department?.code === department?.code
      );

      return {
        success: true,
        data: { department, projects },
      };
    }
  },
};

