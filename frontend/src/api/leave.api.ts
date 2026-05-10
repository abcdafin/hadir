import api from './axios';

export const leaveApi = {
  request: (data: { type: string; startDate: string; endDate: string; reason: string }) =>
    api.post('/leave', data),
  getMy: () => api.get('/leave/my'),
  getAll: (params?: { status?: string; page?: number; limit?: number }) =>
    api.get('/leave', { params }),
  approve: (id: number) => api.patch(`/leave/${id}/approve`),
  reject: (id: number) => api.patch(`/leave/${id}/reject`),
};
