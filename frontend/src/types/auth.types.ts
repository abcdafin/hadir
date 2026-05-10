export interface User {
  id: number;
  email: string;
  role: 'ADMIN' | 'EMPLOYEE';
  employee?: {
    id: number;
    nip: string;
    fullName: string;
    department: string;
    position: string;
    phone?: string;
    address?: string;
  };
}

export interface LoginResponse {
  access_token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}
