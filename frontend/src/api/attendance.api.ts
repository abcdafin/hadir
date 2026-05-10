import api from './axios';

export const attendanceApi = {
  checkIn: (formData: FormData) =>
    api.post('/attendance/check-in', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  checkOut: (formData: FormData) =>
    api.post('/attendance/check-out', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getMy: (params?: { month?: number; year?: number }) =>
    api.get('/attendance/my', { params }),
  getAll: (params?: {
    date?: string;
    department?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) =>
    api.get('/attendance', { params }),
  getTodaySummary: () => api.get('/attendance/today-summary'),
  downloadPhoto: async (attendanceId: number, filename?: string) => {
    const response = await api.get(`/attendance/${attendanceId}/photo`, {
      responseType: 'blob',
    });
    const url = URL.createObjectURL(response.data as Blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || `absensi-${attendanceId}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },
  update: (id: number, data: { checkIn?: string; checkOut?: string; notes?: string; status?: string }) =>
    api.patch(`/attendance/${id}`, data),
  delete: (id: number) => api.delete(`/attendance/${id}`),
};
