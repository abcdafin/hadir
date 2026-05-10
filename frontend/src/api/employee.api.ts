import api from './axios';

export interface CreateEmployeePayload {
  email: string;
  password: string;
  nip: string;
  fullName: string;
  department: string;
  position: string;
  phone?: string;
  address?: string;
}

export type UpdateEmployeePayload = Pick<
  CreateEmployeePayload,
  'fullName' | 'department' | 'position' | 'phone' | 'address'
>;

export const employeeApi = {
  getAll: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get('/employees', { params }),
  getById: (id: number) => api.get(`/employees/${id}`),
  getDepartments: () => api.get('/employees/departments'),
  create: (data: CreateEmployeePayload) => api.post('/employees', data),
  update: (id: number, data: UpdateEmployeePayload) => api.put(`/employees/${id}`, data),
  deactivate: (id: number) => api.delete(`/employees/${id}`),
  reactivate: (id: number) => api.patch(`/employees/${id}/reactivate`),
  resetPassword: (id: number, password: string) =>
    api.patch(`/employees/${id}/reset-password`, { password }),
};
