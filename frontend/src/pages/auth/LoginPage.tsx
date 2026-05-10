import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import AlertBanner from '../../components/common/AlertBanner';
import AppIcon from '../../components/common/AppIcon';
import { useAuth } from '../../hooks/useAuth';
import { getErrorMessage } from '../../utils/errorMessage';

const loginSchema = z.object({
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(1, 'Kata sandi wajib diisi'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    setError('');
    try {
      const user = await login(data);
      if (user.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/employee/dashboard');
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Login gagal. Periksa email dan kata sandi.'));
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email: string, password: string) => {
    setError('');
    setValue('email', email);
    setValue('password', password);
  };

  return (
    <div className="flex min-h-screen w-full bg-white">
      <div className="relative hidden items-center justify-center overflow-hidden bg-mesh-pattern p-12 lg:flex lg:w-1/2">
        <div className="z-10 flex max-w-lg flex-col items-center text-center">
          <div className="mb-8 rounded-3xl border border-white/20 bg-white/10 p-6 shadow-2xl backdrop-blur-md">
            <img
              alt="HADIR Systems Logo"
              className="h-24 w-auto object-contain brightness-0 invert drop-shadow-lg"
              src="/logo.png"
            />
          </div>
          <h2 className="text-4xl font-bold leading-tight tracking-normal text-white md:text-5xl">
            Kelola Kehadiran Tim Anda dengan Mudah
          </h2>
        </div>
      </div>

      <div className="relative flex w-full items-center justify-center bg-white p-6 sm:p-12 lg:w-1/2">
        <main className="relative z-10 flex w-full max-w-md flex-col gap-8 rounded-2xl border border-gray-100 bg-white/80 p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl sm:p-10">
          <header className="z-10 flex flex-col gap-3">
            <img
              alt="HADIR Systems Logo"
              className="mb-4 h-12 w-auto object-contain lg:hidden"
              src="/logo.png"
            />
            <div className="flex flex-col gap-2">
              <h1 className="text-3xl font-bold tracking-normal text-gray-900">Selamat Datang</h1>
              <p className="text-gray-600">Silakan masuk ke akun HADIR Anda.</p>
            </div>
          </header>

          {error && <AlertBanner variant="error" title="Login gagal" message={error} onDismiss={() => setError('')} />}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="z-10 flex w-full flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700" htmlFor="email">
                Email Perusahaan
              </label>
              <div className="relative">
                <AppIcon name="mail" className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" />
                <input
                  id="email"
                  type="email"
                  {...register('email')}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-gray-900 outline-none transition-all placeholder:text-gray-500 focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
                  placeholder="contoh@company.com"
                />
              </div>
              {errors.email && <p className="mt-0.5 text-xs text-rose-600">{errors.email.message}</p>}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700" htmlFor="password">
                Kata Sandi
              </label>
              <div className="relative">
                <AppIcon name="lock" className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-10 text-gray-900 outline-none transition-all placeholder:text-gray-500 focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
                  placeholder="password"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 transition-colors hover:text-gray-800"
                >
                  <AppIcon name={showPassword ? 'visibility_off' : 'visibility'} className="h-5 w-5" />
                </button>
              </div>
              {errors.password && <p className="mt-0.5 text-xs text-rose-600">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-dark py-3.5 text-base font-semibold text-white shadow-lg shadow-brand-dark/20 transition-all duration-300 hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  <span className="sr-only">Memproses login</span>
                </>
              ) : (
                <>
                  Masuk
                  <AppIcon name="arrow_forward" className="h-5 w-5" />
                </>
              )}
            </button>
          </form>

          <section className="z-10 mt-4 flex w-full flex-col gap-4 border-t border-gray-100 pt-6">
            <h2 className="text-center text-xs font-semibold uppercase tracking-wider text-gray-600">Akun Demo</h2>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <button
                type="button"
                className="group flex flex-col gap-1 rounded-xl border border-gray-100 bg-gray-50 p-3 text-left transition-all hover:border-brand-600/50 hover:bg-brand-primary/5"
                onClick={() => fillDemo('admin@company.com', 'admin123')}
                aria-label="Gunakan akun demo administrator"
              >
                <div className="mb-1 flex items-center gap-2">
                  <AppIcon name="shield_person" className="h-4 w-4 text-gray-500 transition-colors group-hover:text-brand-600" />
                  <span className="text-sm font-semibold text-gray-700 transition-colors group-hover:text-brand-dark">Administrator</span>
                </div>
                <span className="break-all text-xs text-gray-600">admin@company.com</span>
              </button>

              <button
                type="button"
                className="group flex flex-col gap-1 rounded-xl border border-gray-100 bg-gray-50 p-3 text-left transition-all hover:border-brand-600/50 hover:bg-brand-primary/5"
                onClick={() => fillDemo('budi@company.com', 'employee123')}
                aria-label="Gunakan akun demo employee"
              >
                <div className="mb-1 flex items-center gap-2">
                  <AppIcon name="person" className="h-4 w-4 text-gray-500 transition-colors group-hover:text-brand-600" />
                  <span className="text-sm font-semibold text-gray-700 transition-colors group-hover:text-brand-dark">Employee</span>
                </div>
                <span className="break-all text-xs text-gray-600">budi@company.com</span>
              </button>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
