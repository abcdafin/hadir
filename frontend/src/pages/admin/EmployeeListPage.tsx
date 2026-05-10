import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeeApi } from '../../api/employee.api';
import AlertBanner from '../../components/common/AlertBanner';
import AppIcon from '../../components/common/AppIcon';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import ResponsiveDataView from '../../components/common/ResponsiveDataView';
import type { Employee, EmployeeListResponse } from '../../types/employee.types';
import { getErrorMessage } from '../../utils/errorMessage';

export default function EmployeeListPage() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [deactivateModal, setDeactivateModal] = useState<Employee | null>(null);
  const [deactivating, setDeactivating] = useState(false);
  const [reactivateModal, setReactivateModal] = useState<Employee | null>(null);
  const [reactivating, setReactivating] = useState(false);
  const [resetModal, setResetModal] = useState<Employee | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetting, setResetting] = useState(false);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await employeeApi.getAll({ page, limit: 10, search: search || undefined });
      const data: EmployeeListResponse = response.data;
      setEmployees(data.data);
      setTotalPages(data.meta.totalPages);
    } catch (err) {
      setEmployees([]);
      setTotalPages(1);
      setError(getErrorMessage(err, 'Gagal memuat data karyawan. Periksa koneksi lalu coba lagi.'));
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    void Promise.resolve().then(fetchEmployees);
  }, [fetchEmployees]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const handleDeactivate = async () => {
    if (!deactivateModal) return;
    setDeactivating(true);
    setError('');
    try {
      await employeeApi.deactivate(deactivateModal.id);
      setNotice(`${deactivateModal.fullName} berhasil dinonaktifkan.`);
      setDeactivateModal(null);
      fetchEmployees();
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal menonaktifkan karyawan. Coba lagi beberapa saat lagi.'));
    } finally {
      setDeactivating(false);
    }
  };

  const handleReactivate = async () => {
    if (!reactivateModal) return;
    setReactivating(true);
    setError('');
    try {
      await employeeApi.reactivate(reactivateModal.id);
      setNotice(`${reactivateModal.fullName} berhasil diaktifkan kembali.`);
      setReactivateModal(null);
      fetchEmployees();
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal mengaktifkan karyawan. Coba lagi beberapa saat lagi.'));
    } finally {
      setReactivating(false);
    }
  };

  const handleResetPassword = async () => {
    if (!resetModal || !newPassword) return;
    setResetting(true);
    setError('');
    try {
      await employeeApi.resetPassword(resetModal.id, newPassword);
      setNotice(`Kata sandi ${resetModal.fullName} berhasil direset.`);
      setResetModal(null);
      setNewPassword('');
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal mereset kata sandi. Coba lagi beberapa saat lagi.'));
    } finally {
      setResetting(false);
    }
  };

  const statusBadge = (emp: Employee) =>
    emp.isActive ? (
      <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
        Aktif
      </span>
    ) : (
      <span className="inline-flex rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
        Nonaktif
      </span>
    );

  const emptyState = (
    <EmptyState
      icon="group_off"
      title="Tidak ada data karyawan"
      description={search ? 'Tidak ada karyawan yang cocok dengan pencarian saat ini.' : 'Tambahkan karyawan pertama untuk mulai mengelola data.'}
      action={
        search
          ? {
              label: 'Bersihkan pencarian',
              onClick: () => {
                setSearchInput('');
                setSearch('');
                setPage(1);
              },
            }
          : { label: 'Tambah Karyawan', onClick: () => navigate('/admin/employees/new') }
      }
    />
  );

  const errorState = (
    <EmptyState
      icon="cloud_off"
      title="Data karyawan gagal dimuat"
      description={error}
      action={{ label: 'Coba lagi', onClick: fetchEmployees }}
    />
  );

  return (
    <div className="space-y-6 sm:space-y-8">
      <section className="gradient-mesh relative overflow-hidden rounded-2xl p-5 text-white shadow-floating sm:rounded-3xl sm:p-8">
        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md sm:mb-4">
              <AppIcon name="group" className="h-4 w-4" />
              Manajemen
            </div>
            <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Manajemen Karyawan</h1>
            <p className="mt-2 font-medium text-white/85">Kelola data karyawan perusahaan Anda</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admin/employees/new')}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-brand-dark shadow-lg transition-colors hover:bg-white/90 active:scale-95 sm:w-auto"
          >
            <AppIcon name="person_add" className="h-5 w-5" />
            Tambah Karyawan
          </button>
        </div>
      </section>

      {notice && (
        <AlertBanner variant="success" title="Berhasil" message={notice} onDismiss={() => setNotice('')} />
      )}

      {error && !loading && (
        <AlertBanner
          variant="error"
          title="Tidak bisa memuat data"
          message={error}
          onDismiss={() => setError('')}
          action={{ label: 'Coba lagi', onClick: fetchEmployees }}
        />
      )}

      <div className="relative">
        <AppIcon name="search" className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-600" />
        <input
          type="text"
          value={searchInput}
          onChange={(e) => {
            setSearchInput(e.target.value);
          }}
          placeholder="Cari nama, NIP, atau departemen..."
          aria-label="Cari karyawan"
          className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-slate-800 shadow-soft outline-none transition-all placeholder:text-slate-500 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft">
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          errorState
        ) : (
          <ResponsiveDataView
            items={employees}
            getKey={(emp) => emp.id}
            emptyState={emptyState}
            headers={
              <tr className="border-b border-slate-100 bg-surface-50 text-xs font-bold uppercase tracking-wider text-slate-600">
                <th className="px-6 py-4">NIP</th>
                <th className="px-6 py-4">Nama</th>
                <th className="px-6 py-4">Departemen</th>
                <th className="px-6 py-4">Posisi</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Aksi</th>
              </tr>
            }
            renderTableRow={(emp) => (
              <tr key={emp.id} className="transition-colors hover:bg-slate-50">
                <td className="px-6 py-4 font-mono text-slate-600">{emp.nip}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-brand-primary/10">
                      <AppIcon name="person" className="h-4 w-4 text-brand-600" />
                    </div>
                    <span className="font-medium">{emp.fullName}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-600">{emp.department}</td>
                <td className="px-6 py-4 text-slate-600">{emp.position}</td>
                <td className="px-6 py-4">{statusBadge(emp)}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => navigate(`/admin/employees/${emp.id}/edit`)}
                      className="rounded-xl p-2 text-slate-600 transition-colors hover:bg-brand-primary/10 hover:text-brand-600"
                      aria-label={`Edit ${emp.fullName}`}
                      title="Edit"
                    >
                      <AppIcon name="edit" className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => { setResetModal(emp); setNewPassword(''); }}
                      className="rounded-xl p-2 text-slate-600 transition-colors hover:bg-amber-50 hover:text-amber-700"
                      aria-label={`Reset kata sandi ${emp.fullName}`}
                      title="Reset Kata Sandi"
                    >
                      <AppIcon name="key" className="h-5 w-5" />
                    </button>
                    {emp.isActive && (
                      <button
                        type="button"
                        onClick={() => setDeactivateModal(emp)}
                        className="rounded-xl p-2 text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
                        aria-label={`Nonaktifkan ${emp.fullName}`}
                        title="Nonaktifkan"
                      >
                        <AppIcon name="person_remove" className="h-5 w-5" />
                      </button>
                    )}
                    {!emp.isActive && (
                      <button
                        type="button"
                        onClick={() => setReactivateModal(emp)}
                        className="rounded-xl p-2 text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700"
                        aria-label={`Aktifkan ${emp.fullName}`}
                        title="Aktifkan"
                      >
                        <AppIcon name="person_check" className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )}
            renderMobileCard={(emp) => (
              <article className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-brand-primary/10">
                      <AppIcon name="person" className="h-5 w-5 text-brand-600" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate font-semibold text-slate-900">{emp.fullName}</h2>
                      <p className="font-mono text-sm text-slate-600">{emp.nip}</p>
                    </div>
                  </div>
                  {statusBadge(emp)}
                </div>
                <dl className="grid grid-cols-1 gap-3 text-sm">
                  <div>
                    <dt className="font-semibold text-slate-700">Departemen</dt>
                    <dd className="text-slate-600">{emp.department}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-700">Posisi</dt>
                    <dd className="text-slate-600">{emp.position}</dd>
                  </div>
                </dl>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/admin/employees/${emp.id}/edit`)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    <AppIcon name="edit" className="h-4 w-4" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => { setResetModal(emp); setNewPassword(''); }}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-amber-200 px-3 py-2 text-sm font-semibold text-amber-700 transition-colors hover:bg-amber-50"
                  >
                    <AppIcon name="key" className="h-4 w-4" />
                    Reset Sandi
                  </button>
                  {emp.isActive && (
                    <button
                      type="button"
                      onClick={() => setDeactivateModal(emp)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-50"
                    >
                      <AppIcon name="person_remove" className="h-4 w-4" />
                      Nonaktifkan
                    </button>
                  )}
                  {!emp.isActive && (
                    <button
                      type="button"
                      onClick={() => setReactivateModal(emp)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-emerald-200 px-3 py-2 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-50"
                    >
                      <AppIcon name="person_check" className="h-4 w-4" />
                      Aktifkan
                    </button>
                  )}
                </div>
              </article>
            )}
          />
        )}

        {!loading && !error && totalPages > 1 && (
          <div className="flex flex-col gap-3 border-t border-slate-100 bg-surface-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <AppIcon name="chevron_left" className="h-4 w-4" />
              Sebelumnya
            </button>
            <span className="text-center text-sm font-medium text-slate-600">Halaman {page} dari {totalPages}</span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Selanjutnya
              <AppIcon name="chevron_right" className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <Modal open={!!deactivateModal} onClose={() => setDeactivateModal(null)} title="Nonaktifkan Karyawan">
        <div className="mb-6 flex items-start gap-4">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-rose-100">
            <AppIcon name="warning" className="h-6 w-6 text-rose-600" />
          </div>
          <div>
            <p className="font-medium text-slate-700">Apakah Anda yakin ingin menonaktifkan karyawan:</p>
            <p className="mt-1 font-bold text-slate-800">
              {deactivateModal?.fullName} ({deactivateModal?.nip})
            </p>
            <p className="mt-2 text-sm text-slate-600">Karyawan tidak akan bisa login sampai diaktifkan kembali.</p>
          </div>
        </div>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setDeactivateModal(null)}
            className="rounded-xl border border-slate-200 px-5 py-2.5 font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleDeactivate}
            disabled={deactivating}
            className="flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 font-medium text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
          >
            {deactivating ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            ) : (
              <AppIcon name="person_remove" className="h-4 w-4" />
            )}
            Nonaktifkan
          </button>
        </div>
      </Modal>

      <Modal open={!!reactivateModal} onClose={() => setReactivateModal(null)} title="Aktifkan Karyawan">
        <div className="mb-6 flex items-start gap-4">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-100">
            <AppIcon name="person_check" className="h-6 w-6 text-emerald-700" />
          </div>
          <div>
            <p className="font-medium text-slate-700">Aktifkan kembali karyawan:</p>
            <p className="mt-1 font-bold text-slate-800">
              {reactivateModal?.fullName} ({reactivateModal?.nip})
            </p>
            <p className="mt-2 text-sm text-slate-600">Karyawan akan bisa login dan melakukan absensi kembali.</p>
          </div>
        </div>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setReactivateModal(null)}
            className="rounded-xl border border-slate-200 px-5 py-2.5 font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleReactivate}
            disabled={reactivating}
            className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
          >
            {reactivating ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            ) : (
              <AppIcon name="person_check" className="h-4 w-4" />
            )}
            Aktifkan
          </button>
        </div>
      </Modal>

      <Modal open={!!resetModal} onClose={() => { setResetModal(null); setNewPassword(''); }} title="Reset Kata Sandi">
        <div className="mb-6 flex items-start gap-4">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-amber-100">
            <AppIcon name="key" className="h-6 w-6 text-amber-600" />
          </div>
          <div>
            <p className="font-medium text-slate-700">Reset kata sandi untuk:</p>
            <p className="mt-1 font-bold text-slate-800">{resetModal?.fullName} ({resetModal?.nip})</p>
            <p className="mt-2 text-sm text-slate-600">Karyawan akan bisa login dengan kata sandi baru.</p>
          </div>
        </div>
        <div className="mb-6">
          <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="new-password">Kata Sandi Baru</label>
          <input
            id="new-password"
            type="text"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-surface-50 px-4 py-3 text-slate-800 outline-none transition-all focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
            placeholder="Minimal 8 karakter (huruf besar, huruf kecil, angka)"
            minLength={8}
          />
        </div>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => { setResetModal(null); setNewPassword(''); }}
            className="rounded-xl border border-slate-200 px-5 py-2.5 font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleResetPassword}
            disabled={resetting || newPassword.length < 8 || !/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/\d/.test(newPassword)}
            className="flex items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 font-medium text-white transition-colors hover:bg-amber-700 disabled:opacity-50"
          >
            {resetting ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            ) : (
              <AppIcon name="key" className="h-4 w-4" />
            )}
            Reset Kata Sandi
          </button>
        </div>
      </Modal>
    </div>
  );
}
