import { useAuthStore } from '../../store/authStore';
import { useNavigate, useLocation } from 'react-router-dom';
import AppIcon from '../common/AppIcon';

interface NavbarProps {
  onToggleSidebar?: () => void;
}

export default function Navbar({ onToggleSidebar }: NavbarProps) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const getDisplayName = (pathname: string) => {
    if (pathname === '/admin/employees/new') return 'Tambah Karyawan';
    if (/^\/admin\/employees\/\d+\/edit$/.test(pathname)) return 'Edit Karyawan';

    const pageLabels: Record<string, string> = {
      '/admin/dashboard': 'Dashboard',
      '/admin/employees': 'Karyawan',
      '/admin/attendance': 'Monitor Absensi',
      '/admin/leave': 'Izin/Cuti',
      '/admin/settings': 'Pengaturan',
      '/employee/dashboard': 'Dashboard',
      '/employee/attendance': 'Absensi',
      '/employee/leave': 'Izin/Cuti',
      '/employee/profile': 'Profil',
    };

    return pageLabels[pathname] || 'Dashboard';
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const displayName = getDisplayName(location.pathname);

  return (
    <header className="mb-6 flex items-center justify-between rounded-2xl bg-white px-4 py-4 shadow-soft sm:px-6">
      <div className="flex items-center gap-3">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Buka navigasi"
            className="rounded-full p-2 text-slate-600 transition-colors hover:bg-slate-50 hover:text-brand-dark lg:hidden"
          >
            <AppIcon name="menu" className="h-5 w-5" />
          </button>
        )}
        <nav aria-label="Breadcrumb" className="flex items-center text-sm font-medium text-slate-600">
          <AppIcon name="home" className="mr-2 h-4 w-4" />
          <span className="mx-2">/</span>
          <span className="text-slate-800">{displayName}</span>
        </nav>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2" aria-label={`Profil ${user?.employee?.fullName || user?.email || 'pengguna'}`}>
          <div className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-brand-primary/10">
            <AppIcon name="person" className="h-4 w-4 text-brand-dark" />
          </div>
          <span className="hidden text-sm font-medium text-slate-700 sm:inline">{user?.employee?.fullName || user?.email}</span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-700 hover:border-red-200"
        >
          <AppIcon name="logout" className="h-4 w-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
