import { NavLink } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import AppIcon, { type AppIconName } from '../common/AppIcon';

const employeeMenu: Array<{ to: string; label: string; icon: AppIconName }> = [
  { to: '/employee/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/employee/attendance', label: 'Absensi', icon: 'how_to_reg' },
  { to: '/employee/leave', label: 'Izin/Cuti', icon: 'event_note' },
  { to: '/employee/profile', label: 'Profil', icon: 'person' },
];

const adminMenu: Array<{ to: string; label: string; icon: AppIconName }> = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/admin/employees', label: 'Karyawan', icon: 'group' },
  { to: '/admin/attendance', label: 'Monitor Absensi', icon: 'monitoring' },
  { to: '/admin/leave', label: 'Izin/Cuti', icon: 'event_note' },
  { to: '/admin/settings', label: 'Pengaturan', icon: 'settings' },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { user } = useAuthStore();
  const menuItems = user?.role === 'ADMIN' ? adminMenu : employeeMenu;

  return (
    <>
      {open && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
          aria-label="Tutup navigasi"
        />
      )}
      <aside
        aria-label="Navigasi aplikasi"
        className={`fixed top-0 left-0 h-full w-64 bg-brand-dark text-white z-50 transform transition-transform duration-200 ease-in-out lg:translate-x-0 flex flex-col justify-between ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="px-6 pt-8 pb-6 flex items-center justify-center">
            <img src="/logo.png" alt="HADIR" className="h-12 object-contain brightness-0 invert" />
          </div>
          <nav aria-label="Menu utama" className="px-3 mt-4 flex flex-col gap-1">
            {menuItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${
                    isActive
                      ? 'bg-brand-secondary/20 text-brand-secondary'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                <AppIcon name={item.icon} className="h-5 w-5" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="p-4 mt-auto">
          <div className="bg-white/10 rounded-2xl p-3 flex items-center gap-3 border border-white/5">
            <div className="w-10 h-10 rounded-full bg-brand-primary/20 flex items-center justify-center border border-brand-primary/40 flex-shrink-0">
              <AppIcon name="person" className="h-5 w-5 text-brand-primary" />
            </div>
            <div className="overflow-hidden min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {user?.employee?.fullName || user?.email}
              </p>
              <p className="text-xs text-brand-secondary truncate">
                {user?.employee?.nip || user?.role}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
