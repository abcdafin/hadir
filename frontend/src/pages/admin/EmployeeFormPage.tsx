import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import type { Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { employeeApi } from '../../api/employee.api';
import AlertBanner from '../../components/common/AlertBanner';
import AppIcon from '../../components/common/AppIcon';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getErrorMessage } from '../../utils/errorMessage';

const passwordMsg = 'Password minimal 8 karakter, harus mengandung huruf besar, huruf kecil, dan angka';
const createSchema = z.object({
  email: z.string().email('Format email tidak valid'),
  password: z.string()
    .min(8, passwordMsg)
    .regex(/[a-z]/, passwordMsg)
    .regex(/[A-Z]/, passwordMsg)
    .regex(/\d/, passwordMsg),
  nip: z.string().min(1, 'NIP wajib diisi'),
  fullName: z.string().min(1, 'Nama wajib diisi'),
  department: z.string().min(1, 'Departemen wajib diisi'),
  position: z.string().min(1, 'Posisi wajib diisi'),
  phone: z.string().optional(),
  address: z.string().optional(),
});

const editSchema = z.object({
  fullName: z.string().min(1, 'Nama wajib diisi'),
  department: z.string().min(1, 'Departemen wajib diisi'),
  position: z.string().min(1, 'Posisi wajib diisi'),
  phone: z.string().optional(),
  address: z.string().optional(),
});

type EmployeeFormValues = z.infer<typeof createSchema>;

export default function EmployeeFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const [fetchError, setFetchError] = useState('');
  const [formError, setFormError] = useState('');

  const schema = isEdit ? editSchema : createSchema;
  const resolver = zodResolver(schema) as unknown as Resolver<EmployeeFormValues>;

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<EmployeeFormValues>({
    resolver,
  });

  useEffect(() => {
    if (isEdit && id) {
      const fetchEmployee = async () => {
        setFetchError('');
        try {
          const response = await employeeApi.getById(parseInt(id));
          const emp = response.data;
          setValue('fullName', emp.fullName);
          setValue('department', emp.department);
          setValue('position', emp.position);
          setValue('phone', emp.phone || '');
          setValue('address', emp.address || '');
        } catch (err) {
          setFetchError(getErrorMessage(err, 'Gagal mengambil data karyawan.'));
        } finally {
          setFetching(false);
        }
      };
      void Promise.resolve().then(fetchEmployee);
    }
  }, [id, isEdit, setValue]);

  const onSubmit = async (data: EmployeeFormValues) => {
    setLoading(true);
    setFormError('');
    try {
      if (isEdit && id) {
        await employeeApi.update(parseInt(id), data);
      } else {
        await employeeApi.create(data);
      }
      navigate('/admin/employees');
    } catch (err) {
      setFormError(getErrorMessage(err, 'Gagal menyimpan data. Periksa input lalu coba lagi.'));
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate('/admin/employees')}
          aria-label="Kembali ke daftar karyawan"
          className="rounded-xl p-2 text-slate-600 transition-colors hover:bg-slate-100"
        >
          <AppIcon name="arrow_back" className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{isEdit ? 'Edit Karyawan' : 'Tambah Karyawan'}</h1>
          <p className="text-sm text-slate-600">{isEdit ? 'Perbarui informasi karyawan' : 'Tambahkan karyawan baru ke sistem'}</p>
        </div>
      </div>

      {fetchError && (
        <AlertBanner
          variant="error"
          title="Data tidak tersedia"
          message={fetchError}
          action={{ label: 'Kembali ke daftar', onClick: () => navigate('/admin/employees') }}
        />
      )}

      {!fetchError && (
        <div className="max-w-3xl overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft">
          <div className="flex items-center gap-3 border-b border-slate-100 bg-surface-50 px-5 py-4 sm:px-6 sm:py-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-primary/10">
              <AppIcon name="person_add" className="h-5 w-5 text-brand-600" />
            </div>
            <h2 className="text-lg font-bold text-slate-800">Informasi Karyawan</h2>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6 p-5 sm:p-8">
            {formError && <AlertBanner variant="error" title="Gagal menyimpan" message={formError} onDismiss={() => setFormError('')} />}

            {isEdit && (
              <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700">
                <AppIcon name="info" className="h-4 w-4 shrink-0" />
                Email dan NIP tidak dapat diubah. Jika perlu mengubah data tersebut, buat karyawan baru atau hubungi administrator sistem.
              </div>
            )}

            {!isEdit && (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="email">
                    Email <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <AppIcon name="mail" className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-600" />
                    <input
                      id="email"
                      type="email"
                      {...register('email')}
                      className="w-full rounded-xl border border-slate-200 bg-surface-50 py-3 pl-10 pr-4 text-slate-800 outline-none transition-all placeholder:text-slate-500 focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
                      placeholder="email@company.com"
                    />
                  </div>
                  {errors.email && <p className="mt-1.5 text-xs text-rose-600">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="password">
                    Password <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <AppIcon name="lock" className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-600" />
                    <input
                      id="password"
                      type="password"
                      {...register('password')}
                      className="w-full rounded-xl border border-slate-200 bg-surface-50 py-3 pl-10 pr-4 text-slate-800 outline-none transition-all placeholder:text-slate-500 focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
                      placeholder="Minimal 6 karakter"
                    />
                  </div>
                  {errors.password && <p className="mt-1.5 text-xs text-rose-600">{errors.password.message}</p>}
                </div>
              </div>
            )}

            {!isEdit && (
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="nip">
                  NIP <span className="text-rose-600">*</span>
                </label>
                <div className="relative max-w-xs">
                  <AppIcon name="badge" className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-600" />
                  <input
                    id="nip"
                    type="text"
                    {...register('nip')}
                    className="w-full rounded-xl border border-slate-200 bg-surface-50 py-3 pl-10 pr-4 text-slate-800 outline-none transition-all placeholder:text-slate-500 focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
                    placeholder="EMP004"
                  />
                </div>
                {errors.nip && <p className="mt-1.5 text-xs text-rose-600">{errors.nip.message}</p>}
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="fullName">
                Nama Lengkap <span className="text-rose-600">*</span>
              </label>
              <div className="relative">
                <AppIcon name="person" className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-600" />
                <input
                  id="fullName"
                  type="text"
                  {...register('fullName')}
                  className="w-full rounded-xl border border-slate-200 bg-surface-50 py-3 pl-10 pr-4 text-slate-800 outline-none transition-all placeholder:text-slate-500 focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
                  placeholder="Nama lengkap karyawan"
                />
              </div>
              {errors.fullName && <p className="mt-1.5 text-xs text-rose-600">{errors.fullName.message}</p>}
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="department">
                  Departemen <span className="text-rose-600">*</span>
                </label>
                <input
                  id="department"
                  type="text"
                  {...register('department')}
                  className="w-full rounded-xl border border-slate-200 bg-surface-50 px-4 py-3 text-slate-800 outline-none transition-all placeholder:text-slate-500 focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
                  placeholder="Engineering"
                />
                {errors.department && <p className="mt-1.5 text-xs text-rose-600">{errors.department.message}</p>}
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="position">
                  Posisi <span className="text-rose-600">*</span>
                </label>
                <input
                  id="position"
                  type="text"
                  {...register('position')}
                  className="w-full rounded-xl border border-slate-200 bg-surface-50 px-4 py-3 text-slate-800 outline-none transition-all placeholder:text-slate-500 focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
                  placeholder="Backend Developer"
                />
                {errors.position && <p className="mt-1.5 text-xs text-rose-600">{errors.position.message}</p>}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="phone">No. HP</label>
              <div className="relative max-w-xs">
                <AppIcon name="phone" className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-600" />
                <input
                  id="phone"
                  type="text"
                  {...register('phone')}
                  className="w-full rounded-xl border border-slate-200 bg-surface-50 py-3 pl-10 pr-4 text-slate-800 outline-none transition-all placeholder:text-slate-500 focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
                  placeholder="08123456789"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="address">Alamat</label>
              <textarea
                id="address"
                {...register('address')}
                className="w-full resize-none rounded-xl border border-slate-200 bg-surface-50 px-4 py-3 text-slate-800 outline-none transition-all placeholder:text-slate-500 focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
                rows={3}
                placeholder="Alamat lengkap"
              />
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-dark px-6 py-3 font-semibold text-white shadow-lg shadow-brand-dark/20 transition-all duration-300 hover:bg-brand-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                  <>
                    <AppIcon name="save" className="h-5 w-5" />
                    {isEdit ? 'Simpan Perubahan' : 'Tambah Karyawan'}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin/employees')}
                className="rounded-xl border border-slate-200 px-6 py-3 font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
