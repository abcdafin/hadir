import { useState, useEffect, useCallback } from 'react';
import { attendanceApi } from '../../api/attendance.api';
import { employeeApi } from '../../api/employee.api';
import AlertBanner from '../../components/common/AlertBanner';
import AppIcon from '../../components/common/AppIcon';
import AuthenticatedImage from '../../components/common/AuthenticatedImage';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import ResponsiveDataView from '../../components/common/ResponsiveDataView';
import type { Attendance, AttendanceListResponse } from '../../types/attendance.types';
import { getErrorMessage } from '../../utils/errorMessage';
import { exportAttendanceCsv } from '../../utils/csvExport';
import { getStatusBadge, formatTime, formatDate } from '../../utils/attendanceHelpers';

export default function AttendanceMonitorPage() {
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [photoModal, setPhotoModal] = useState<Attendance | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [departments, setDepartments] = useState<string[]>([]);
  const [editModal, setEditModal] = useState<Attendance | null>(null);
  const [editCheckIn, setEditCheckIn] = useState('');
  const [editCheckOut, setEditCheckOut] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editStatus, setEditStatus] = useState('');
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState('');
  const [notice, setNotice] = useState('');
  const [deleteModal, setDeleteModal] = useState<Attendance | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAttendance = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params: { date?: string; department?: string; status?: string; page: number; limit: number } = {
        page,
        limit: 10,
      };
      if (dateFilter) params.date = dateFilter;
      if (departmentFilter) params.department = departmentFilter;
      if (statusFilter) params.status = statusFilter;
      const response = await attendanceApi.getAll(params);
      const data: AttendanceListResponse = response.data;
      setAttendance(data.data);
      setTotalPages(data.meta.totalPages || 1);
    } catch (err) {
      setAttendance([]);
      setTotalPages(1);
      setError(getErrorMessage(err, 'Gagal memuat data absensi. Periksa koneksi lalu coba lagi.'));
    } finally {
      setLoading(false);
    }
  }, [dateFilter, departmentFilter, page, statusFilter]);

  useEffect(() => {
    void Promise.resolve().then(fetchAttendance);
  }, [fetchAttendance]);

  useEffect(() => {
    employeeApi.getDepartments().then((res) => {
      setDepartments(res.data || res);
    }).catch(() => {
      setDepartments([]);
    });
  }, []);

  const resetFilters = () => {
    setDateFilter('');
    setDepartmentFilter('');
    setStatusFilter('');
    setPage(1);
  };

  const toLocalDateTime = (dateStr: string | null | undefined) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const openEditModal = (a: Attendance) => {
    setEditModal(a);
    setEditCheckIn(toLocalDateTime(a.checkIn));
    setEditCheckOut(toLocalDateTime(a.checkOut));
    setEditNotes(a.notes || '');
    setEditStatus(a.status);
    setEditError('');
  };

  const handleEditSave = async () => {
    if (!editModal) return;
    setEditSaving(true);
    setEditError('');
    try {
      await attendanceApi.update(editModal.id, {
        checkIn: editCheckIn || undefined,
        checkOut: editCheckOut || undefined,
        notes: editNotes,
        status: editStatus,
      });
      setNotice('Data absensi berhasil diperbarui.');
      setEditModal(null);
      fetchAttendance();
    } catch (err) {
      setEditError(getErrorMessage(err, 'Gagal memperbarui data absensi.'));
    } finally {
      setEditSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    setDeleting(true);
    try {
      await attendanceApi.delete(deleteModal.id);
      setNotice('Data absensi berhasil dihapus.');
      setDeleteModal(null);
      fetchAttendance();
    } catch (err) {
      setError(getErrorMessage(err, 'Gagal menghapus data absensi.'));
      setDeleteModal(null);
    } finally {
      setDeleting(false);
    }
  };

  const presentCount = attendance.filter((a) => a.status === 'PRESENT').length;
  const lateCount = attendance.filter((a) => a.status === 'LATE').length;
  const hasFilters = Boolean(dateFilter || departmentFilter || statusFilter);

  const emptyState = (
    <EmptyState
      icon="event_busy"
      title="Tidak ada data absensi"
      description={hasFilters ? 'Tidak ada data yang cocok dengan filter saat ini.' : 'Data absensi akan muncul setelah karyawan melakukan absensi.'}
      action={hasFilters ? { label: 'Reset filter', onClick: resetFilters } : undefined}
    />
  );

  const errorState = (
    <EmptyState
      icon="cloud_off"
      title="Data absensi gagal dimuat"
      description={error}
      action={{ label: 'Coba lagi', onClick: fetchAttendance }}
    />
  );

  return (
    <div className="space-y-6 sm:space-y-8">
      <section className="gradient-mesh relative overflow-hidden rounded-2xl p-5 text-white shadow-floating sm:rounded-3xl sm:p-8">
        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md sm:mb-4">
              <AppIcon name="monitoring" className="h-4 w-4" />
              Monitoring
            </div>
            <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Monitor Absensi</h1>
            <p className="mt-2 font-medium text-white/85">Pantau seluruh kehadiran karyawan secara real-time</p>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center sm:flex sm:gap-4">
            <div className="rounded-2xl border border-white/20 bg-white/15 px-3 py-3 backdrop-blur-md sm:px-5">
              <p className="text-2xl font-bold">{presentCount}</p>
              <p className="text-xs text-white/80">Hadir</p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/15 px-3 py-3 backdrop-blur-md sm:px-5">
              <p className="text-2xl font-bold">{lateCount}</p>
              <p className="text-xs text-white/80">Terlambat</p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/15 px-3 py-3 backdrop-blur-md sm:px-5">
              <p className="text-2xl font-bold">{attendance.length}</p>
              <p className="text-xs text-white/80">Total</p>
            </div>
          </div>
        </div>
      </section>

      {error && !loading && (
        <AlertBanner
          variant="error"
          title="Tidak bisa memuat data"
          message={error}
          onDismiss={() => setError('')}
          action={{ label: 'Coba lagi', onClick: fetchAttendance }}
        />
      )}

      {notice && (
        <AlertBanner variant="success" title="Berhasil" message={notice} onDismiss={() => setNotice('')} />
      )}

      <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-soft">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Filter tanggal</span>
            <AppIcon name="calendar_today" className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-600" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-surface-50 py-2.5 pl-10 pr-4 text-sm text-slate-800 outline-none transition-all focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
            />
          </label>
          <label className="relative flex-1">
            <span className="sr-only">Filter departemen</span>
            <AppIcon name="apartment" className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-600" />
            <select
              value={departmentFilter}
              onChange={(e) => {
                setDepartmentFilter(e.target.value);
                setPage(1);
              }}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-surface-50 py-2.5 pl-10 pr-8 text-sm text-slate-800 outline-none transition-all focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
            >
              <option value="">Semua Departemen</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">Filter status</span>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-surface-50 px-4 py-2.5 text-sm text-slate-800 outline-none transition-all focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 sm:w-auto"
            >
              <option value="">Semua Status</option>
              <option value="PRESENT">Hadir</option>
              <option value="LATE">Terlambat</option>
              <option value="ABSENT">Absen</option>
              <option value="LEAVE">Izin</option>
              <option value="SICK">Sakit</option>
            </select>
          </label>
          <button
            type="button"
            onClick={resetFilters}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <AppIcon name="filter_list_off" className="h-4 w-4" />
            Reset
          </button>
          {attendance.length > 0 && (
            <button
              type="button"
              onClick={() => exportAttendanceCsv(attendance, `absensi-${dateFilter || 'semua'}.csv`, true)}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-brand-dark px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-600"
            >
              <AppIcon name="download" className="h-4 w-4" />
              Export CSV
            </button>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft">
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          errorState
        ) : (
          <ResponsiveDataView
            items={attendance}
            getKey={(item) => item.id}
            emptyState={emptyState}
            headers={
              <tr className="border-b border-slate-100 bg-surface-50 text-xs font-bold uppercase tracking-wider text-slate-600">
                <th className="px-6 py-4">Nama</th>
                <th className="px-6 py-4">NIP</th>
                <th className="px-6 py-4">Tanggal</th>
                <th className="px-6 py-4">Jam Masuk</th>
                <th className="px-6 py-4">Jam Pulang</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Foto Masuk</th>
                <th className="px-6 py-4">Foto Pulang</th>
                <th className="px-6 py-4">Catatan</th>
                <th className="px-6 py-4">Aksi</th>
              </tr>
            }
            renderTableRow={(a) => {
              return (
                <tr key={a.id} className="transition-colors hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-brand-primary/10">
                        <AppIcon name="person" className="h-4 w-4 text-brand-600" />
                      </div>
                      <span className="font-medium">{a.employee?.fullName || '-'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-slate-600">{a.employee?.nip || '-'}</td>
                  <td className="px-6 py-4 text-slate-600">{formatDate(a.date)}</td>
                  <td className={`px-6 py-4 font-mono font-medium ${a.status === 'LATE' ? 'text-rose-700' : 'text-brand-600'}`}>
                    {formatTime(a.checkIn)}
                  </td>
                  <td className="px-6 py-4 font-mono">{formatTime(a.checkOut)}</td>
                  <td className="px-6 py-4">{getStatusBadge(a.status)}</td>
                  <td className="px-6 py-4">
                    {a.photoUrl ? (
                      <button type="button" onClick={() => setPhotoModal(a)} aria-label={`Lihat foto masuk ${a.employee?.fullName || ''}`}>
                        <AuthenticatedImage
                          attendanceId={a.id}
                          photoType="check-in"
                          alt=""
                          className="h-10 w-10 rounded-lg border border-slate-100 object-cover transition-opacity hover:opacity-80"
                        />
                      </button>
                    ) : (
                      <span className="text-slate-600">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {a.checkOutPhotoUrl ? (
                      <button type="button" onClick={() => setPhotoModal(a)} aria-label={`Lihat foto pulang ${a.employee?.fullName || ''}`}>
                        <AuthenticatedImage
                          attendanceId={a.id}
                          photoType="check-out"
                          alt=""
                          className="h-10 w-10 rounded-lg border border-slate-100 object-cover transition-opacity hover:opacity-80"
                        />
                      </button>
                    ) : (
                      <span className="text-slate-600">-</span>
                    )}
                  </td>
                  <td className="max-w-[150px] truncate px-6 py-4 text-slate-600">{a.notes || '-'}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(a)}
                        className="rounded-xl p-2 text-slate-600 transition-colors hover:bg-brand-primary/10 hover:text-brand-600"
                        aria-label={`Edit absensi ${a.employee?.fullName || ''}`}
                        title="Koreksi data"
                      >
                        <AppIcon name="edit" className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteModal(a)}
                        className="rounded-xl p-2 text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
                        aria-label={`Hapus absensi ${a.employee?.fullName || ''}`}
                        title="Hapus data"
                      >
                        <AppIcon name="delete" className="h-5 w-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            }}
            renderMobileCard={(a) => {
              return (
                <article className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate font-semibold text-slate-900">{a.employee?.fullName || 'Karyawan'}</h2>
                      <p className="font-mono text-sm text-slate-600">{a.employee?.nip || '-'}</p>
                    </div>
                    {getStatusBadge(a.status)}
                  </div>
                  <dl className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <dt className="font-semibold text-slate-700">Tanggal</dt>
                      <dd className="text-slate-600">{formatDate(a.date)}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-slate-700">Departemen</dt>
                      <dd className="text-slate-600">{a.employee?.department || '-'}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-slate-700">Masuk</dt>
                      <dd className={`font-mono font-semibold ${a.status === 'LATE' ? 'text-rose-700' : 'text-brand-600'}`}>{formatTime(a.checkIn)}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-slate-700">Pulang</dt>
                      <dd className="font-mono text-slate-700">{formatTime(a.checkOut)}</dd>
                    </div>
                  </dl>
                  {(a.photoUrl || a.checkOutPhotoUrl) && (
                    <div className="flex items-center gap-2">
                      {a.photoUrl && (
                        <button
                          type="button"
                          onClick={() => setPhotoModal(a)}
                          className="flex items-center gap-1 rounded-lg border border-brand-200 bg-brand-primary/5 px-2 py-1 text-xs font-semibold text-brand-600 hover:bg-brand-primary/10"
                        >
                          <AuthenticatedImage
                            attendanceId={a.id}
                            photoType="check-in"
                            alt=""
                            className="h-8 w-8 rounded object-cover"
                            fallbackClassName="h-8 w-8 rounded"
                          />
                          Foto Masuk
                        </button>
                      )}
                      {a.checkOutPhotoUrl && (
                        <button
                          type="button"
                          onClick={() => setPhotoModal(a)}
                          className="flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-100"
                        >
                          <AuthenticatedImage
                            attendanceId={a.id}
                            photoType="check-out"
                            alt=""
                            className="h-8 w-8 rounded object-cover"
                            fallbackClassName="h-8 w-8 rounded"
                          />
                          Foto Pulang
                        </button>
                      )}
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-3 rounded-xl bg-surface-50 p-3">
                    <p className="min-w-0 truncate text-sm text-slate-600">{a.notes || 'Tidak ada catatan'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEditModal(a)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    <AppIcon name="edit" className="h-4 w-4" />
                    Koreksi
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteModal(a)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-50"
                  >
                    <AppIcon name="delete" className="h-4 w-4" />
                    Hapus
                  </button>
                </article>
              );
            }}
          />
        )}
        {!loading && !error && totalPages > 1 && (
          <div className="flex flex-col gap-3 border-t border-slate-100 bg-surface-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={page === 1}
              className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <AppIcon name="chevron_left" className="h-4 w-4" />
              Sebelumnya
            </button>
            <span className="text-center text-sm font-medium text-slate-600">Halaman {page} dari {totalPages}</span>
            <button
              type="button"
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              disabled={page === totalPages}
              className="flex items-center justify-center gap-1 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Selanjutnya
              <AppIcon name="chevron_right" className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <Modal open={!!photoModal} onClose={() => setPhotoModal(null)} title="Foto Absensi">
        {photoModal && (
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-sm font-semibold text-slate-700">Foto Masuk</p>
              <AuthenticatedImage
                attendanceId={photoModal.id}
                photoType="check-in"
                alt={`Foto masuk ${photoModal.employee?.fullName || 'karyawan'}`}
                className="w-full rounded-xl"
                fallbackClassName="h-60 w-full rounded-xl"
              />
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold text-slate-700">Foto Pulang</p>
              <AuthenticatedImage
                attendanceId={photoModal.id}
                photoType="check-out"
                alt={`Foto pulang ${photoModal.employee?.fullName || 'karyawan'}`}
                className="w-full rounded-xl"
                fallbackClassName="h-60 w-full rounded-xl"
              />
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!editModal} onClose={() => setEditModal(null)} title="Koreksi Data Absensi">
        {editModal && (
          <div className="space-y-5">
            {editError && <AlertBanner variant="error" title="Gagal" message={editError} onDismiss={() => setEditError('')} />}
            <div className="rounded-xl bg-surface-50 p-4">
              <p className="text-sm font-semibold text-slate-800">{editModal.employee?.fullName}</p>
              <p className="font-mono text-xs text-slate-600">{editModal.employee?.nip} &middot; {formatDate(editModal.date)}</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="edit-checkin">Jam Masuk</label>
                <input
                  id="edit-checkin"
                  type="datetime-local"
                  value={editCheckIn}
                  onChange={(e) => setEditCheckIn(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-surface-50 px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="edit-checkout">Jam Pulang</label>
                <input
                  id="edit-checkout"
                  type="datetime-local"
                  value={editCheckOut}
                  onChange={(e) => setEditCheckOut(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-surface-50 px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="edit-status">Status</label>
              <select
                id="edit-status"
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-surface-50 px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
              >
                <option value="PRESENT">Hadir</option>
                <option value="LATE">Terlambat</option>
                <option value="ABSENT">Absen</option>
              <option value="LEAVE">Izin</option>
              <option value="SICK">Sakit</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700" htmlFor="edit-notes">Catatan</label>
              <textarea
                id="edit-notes"
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                rows={3}
                className="w-full resize-none rounded-xl border border-slate-200 bg-surface-50 px-4 py-3 text-sm text-slate-800 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
              />
            </div>
            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setEditModal(null)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleEditSave}
                disabled={editSaving}
                className="flex items-center justify-center gap-2 rounded-xl bg-brand-dark px-5 py-2.5 font-medium text-white transition-colors hover:bg-brand-600 disabled:opacity-50"
              >
                {editSaving ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                  <AppIcon name="save" className="h-4 w-4" />
                )}
                Simpan Perubahan
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!deleteModal} onClose={() => setDeleteModal(null)} title="Hapus Data Absensi">
        {deleteModal && (
          <div className="space-y-5">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-100">
                <AppIcon name="warning" className="h-6 w-6 text-rose-600" />
              </div>
              <div>
                <p className="font-medium text-slate-700">Yakin ingin menghapus data absensi?</p>
                <p className="mt-1 font-bold text-slate-800">
                  {deleteModal.employee?.fullName} - {formatDate(deleteModal.date)}
                </p>
                <p className="mt-2 text-sm text-slate-600">Tindakan ini tidak dapat dibatalkan.</p>
              </div>
            </div>
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeleteModal(null)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 font-medium text-white transition-colors hover:bg-rose-700 disabled:opacity-50"
              >
                {deleting ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                  <AppIcon name="delete" className="h-4 w-4" />
                )}
                Hapus
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
