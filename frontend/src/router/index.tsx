import { createBrowserRouter } from 'react-router-dom';
import App from '../App';
import LoginPage from '../pages/auth/LoginPage';
import NotFoundPage from '../pages/NotFoundPage';
import ProtectedRoute from '../components/layout/ProtectedRoute';
import EmployeeDashboard from '../pages/employee/DashboardPage';
import AttendancePage from '../pages/employee/AttendancePage';
import LeavePage from '../pages/employee/LeavePage';
import ProfilePage from '../pages/employee/ProfilePage';
import AdminDashboard from '../pages/admin/DashboardPage';
import EmployeeListPage from '../pages/admin/EmployeeListPage';
import EmployeeFormPage from '../pages/admin/EmployeeFormPage';
import AttendanceMonitorPage from '../pages/admin/AttendanceMonitorPage';
import LeaveManagementPage from '../pages/admin/LeaveManagementPage';
import SettingsPage from '../pages/admin/SettingsPage';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/employee',
    element: (
      <ProtectedRoute allowedRoles={['EMPLOYEE']}>
        <App />
      </ProtectedRoute>
    ),
    children: [
      { path: 'dashboard', element: <EmployeeDashboard /> },
      { path: 'attendance', element: <AttendancePage /> },
      { path: 'leave', element: <LeavePage /> },
      { path: 'profile', element: <ProfilePage /> },
    ],
  },
  {
    path: '/admin',
    element: (
      <ProtectedRoute allowedRoles={['ADMIN']}>
        <App />
      </ProtectedRoute>
    ),
    children: [
      { path: 'dashboard', element: <AdminDashboard /> },
      { path: 'employees', element: <EmployeeListPage /> },
      { path: 'employees/new', element: <EmployeeFormPage /> },
      { path: 'employees/:id/edit', element: <EmployeeFormPage /> },
      { path: 'attendance', element: <AttendanceMonitorPage /> },
      { path: 'leave', element: <LeaveManagementPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
  {
    path: '/',
    element: <LoginPage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
