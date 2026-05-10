import api from './axios';

export const settingsApi = {
  getAll: () => api.get('/settings'),
  update: (key: string, value: string) => api.put('/settings', { key, value }),
};
