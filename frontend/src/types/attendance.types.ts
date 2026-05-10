export interface Attendance {
  id: number;
  employeeId: number;
  date: string;
  checkIn?: string;
  checkOut?: string;
  photoUrl: string;
  checkOutPhotoUrl?: string;
  status: 'PRESENT' | 'LATE' | 'ABSENT' | 'LEAVE' | 'SICK';
  notes?: string;
  createdAt: string;
  updatedAt: string;
  employee?: {
    id: number;
    fullName: string;
    nip: string;
    department: string;
  };
}

export interface TodaySummary {
  totalEmployees: number;
  totalAttendance: number;
  presentCount: number;
  lateCount: number;
  attendance: Attendance[];
}

export interface AttendanceListResponse {
  data: Attendance[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
