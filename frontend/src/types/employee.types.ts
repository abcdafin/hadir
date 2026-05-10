export interface Employee {
  id: number;
  userId: number;
  nip: string;
  fullName: string;
  department: string;
  position: string;
  phone?: string;
  address?: string;
  isActive: boolean;
  user: {
    id: number;
    email: string;
    role: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeListResponse {
  data: Employee[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
