import { useNavigate } from 'react-router-dom';
import AppIcon from '../components/common/AppIcon';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="flex max-w-md flex-col items-center text-center">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-primary/10">
          <AppIcon name="search_off" className="h-10 w-10 text-brand-600" />
        </div>
        <h1 className="text-6xl font-bold text-slate-800">404</h1>
        <p className="mt-3 text-lg font-semibold text-slate-700">Halaman Tidak Ditemukan</p>
        <p className="mt-2 text-sm text-slate-500">
          Halaman yang Anda cari tidak ada atau telah dipindahkan.
        </p>
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="mt-6 flex items-center gap-2 rounded-xl bg-brand-dark px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-600"
        >
          <AppIcon name="arrow_back" className="h-4 w-4" />
          Kembali ke Login
        </button>
      </div>
    </div>
  );
}
