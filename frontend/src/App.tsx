import { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { hydrate, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated) return null;

  return (
    <div className="flex min-h-screen bg-surface-50 text-slate-800 antialiased">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main className="flex-1 lg:ml-64 flex flex-col min-w-0 px-4 md:px-8 py-6">
        <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        <Outlet />
      </main>
    </div>
  );
}
