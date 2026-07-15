import axios from 'axios';
import Config from './config';

const apiClient = axios.create({
  baseURL: Config.BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

const api = {
  peoples: {
    getAll: async () => {
      const response = await apiClient.get('/peoples');
      return response.data;
    },
    getById: async (id) => {
      const response = await apiClient.get(`/peoples/${id}`);
      return response.data;
    },
    create: async (formData) => {
      const response = await apiClient.post('/peoples', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    },
    update: async (id, formData) => {
      const response = await apiClient.put(`/peoples/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    },
    delete: async (id) => {
      const response = await apiClient.delete(`/peoples/${id}`);
      return response.data;
    },
  },
  trackers: {
    getAll: async () => {
      const response = await apiClient.get('/trackers');
      return response.data;
    },
    getByUserId: async (idUser) => {
      const response = await apiClient.get(`/trackers/people/${idUser}`);
      return response.data;
    },
    create: async (trackerData) => {
      const response = await apiClient.post('/trackers', trackerData);
      return response.data;
    },
  },
};

export default api;
