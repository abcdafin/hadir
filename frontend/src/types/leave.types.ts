export interface Leave {
  id: number;
  employeeId: number;
  type: 'SICK' | 'PERSONAL' | 'ANNUAL';
  startDate: string;
  endDate: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewedBy: number | null;
  reviewer?: { id: number; email: string } | null;
  employee?: {
    id: number;
    fullName: string;
    nip: string;
    department?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface LeaveListResponse {
  data: Leave[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}
