import { useState, useEffect, useCallback } from 'react';
import { leaveApi } from '../../api/leave.api';
import AlertBanner from '../../components/common/AlertBanner';
import AppIcon from '../../components/common/AppIcon';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import ResponsiveDataView from '../../components/common/ResponsiveDataView';
import type { Leave, LeaveListResponse } from '../../types/leave.types';
import { getErrorMessage } from '../../utils/errorMessage';

const STATUS_BADGE: Record<string, { label: string; classes: string }> = {
  PENDING: {
    label: 'Menunggu',
    classes: 'bg-amber-100 text-amber-800',
  },
  APPROVED: {
    label: 'Disetujui',
    classes: 'bg-emerald-100 text-emerald-800',
  },
  REJECTED: {
    label: 'Ditolak',
    classes: 'bg-rose-100 text-rose-800',
  },
};

const TYPE_LABEL: Record<string, string> = {
  SICK: 'Sakit',
  PERSONAL: 'Izin Pribadi',
  ANNUAL: 'Cuti Tahunan',
};

function getLeaveStatusBadge(status: string) {
  const badge = STATUS_BADGE[status] ?? { label: status, classes: 'bg-slate-100 text-slate-800' };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${badge.classes}`}>
      {badge.label}
    </span>
  );
}

function formatLeaveDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function LeaveManagementPage() {
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [actionModal, setActionModal] = useState<{ leave: Leave; action: 'approve' | 'reject' } | null>(null);
  const [actionSaving, setActionSaving] = useState(false);
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');

  const fetchLeaves = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params: { status?: string; page: number; limit: number } = {
        page,
        limit: 10,
      };
      if (statusFilter) params.status = statusFilter;
      const response = await leaveApi.getAll(params);
      const data: LeaveListResponse = response.data;
      setLeaves(data.data);
      setTotalPages(data.meta.totalPages || 1);
    } catch (err) {
      setLeaves([]);
      setTotalPages(1);
      setError(getErrorMessage(err, 'Gagal memuat data izin/cuti. Periksa koneksi lalu coba lagi.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    void Promise.resolve().then(fetchLeaves);
  }, [fetchLeaves]);

  const resetFilters = () => {
    setStatusFilter('');
    setPage(1);
  };

  const handleAction = async () => {
    if (!actionModal) return;
    setActionSaving(true);
    setActionError('');
    try {
      if (actionModal.action === 'approve') {
        await leaveApi.approve(actionModal.leave.id);
        setNotice(`Izin/cuti ${actionModal.leave.employee?.fullName || 'karyawan'} berhasil disetujui.`);
      } else {
        await leaveApi.reject(actionModal.leave.id);
        setNotice(`Izin/cuti ${actionModal.leave.employee?.fullName || 'karyawan'} berhasil ditolak.`);
      }
      setActionModal(null);
      fetchLeaves();
    } catch (err) {
      setActionError(
        getErrorMessage(err, `Gagal ${actionModal.action === 'approve' ? 'menyetujui' : 'menolak'} izin/cuti.`)
      );
    } finally {
      setActionSaving(false);
    }
  };

  const pendingCount = leaves.filter((l) => l.status === 'PENDING').length;
  const approvedCount = leaves.filter((l) => l.status === 'APPROVED').length;
  const hasFilters = Boolean(statusFilter);

  const emptyState = (
    <EmptyState
      icon="event_busy"
      title="Tidak ada data izin/cuti"
      description={
        hasFilters
          ? 'Tidak ada data yang cocok dengan filter saat ini.'
          : 'Data izin/cuti akan muncul setelah karyawan mengajukan permohonan.'
      }
      action={hasFilters ? { label: 'Reset filter', onClick: resetFilters } : undefined}
    />
  );

  const errorState = (
    <EmptyState
      icon="cloud_off"
      title="Data izin/cuti gagal dimuat"
      description={error}
      action={{ label: 'Coba lagi', onClick: fetchLeaves }}
    />
  );

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Hero */}
      <section className="gradient-mesh relative overflow-hidden rounded-2xl p-5 text-white shadow-floating sm:rounded-3xl sm:p-8">
        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md sm:mb-4">
              <AppIcon name="time_to_leave" className="h-4 w-4" />
              Manajemen
            </div>
            <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Kelola Izin/Cuti</h1>
            <p className="mt-2 font-medium text-white/85">Kelola dan proses seluruh permohonan izin serta cuti karyawan</p>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center sm:flex sm:gap-4">
            <div className="rounded-2xl border border-white/20 bg-white/15 px-3 py-3 backdrop-blur-md sm:px-5">
              <p className="text-2xl font-bold">{pendingCount}</p>
              <p className="text-xs text-white/80">Menunggu</p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/15 px-3 py-3 backdrop-blur-md sm:px-5">
              <p className="text-2xl font-bold">{approvedCount}</p>
              <p className="text-xs text-white/80">Disetujui</p>
            </div>
            <div className="rounded-2xl border border-white/20 bg-white/15 px-3 py-3 backdrop-blur-md sm:px-5">
              <p className="text-2xl font-bold">{leaves.length}</p>
              <p className="text-xs text-white/80">Total</p>
            </div>
          </div>
        </div>
      </section>

      {/* Alerts */}
      {error && !loading && (
        <AlertBanner
          variant="error"
          title="Tidak bisa memuat data"
          message={error}
          onDismiss={() => setError('')}
          action={{ label: 'Coba lagi', onClick: fetchLeaves }}
        />
      )}

      {notice && (
        <AlertBanner variant="success" title="Berhasil" message={notice} onDismiss={() => setNotice('')} />
      )}

      {/* Filters */}
      <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-soft">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Filter status</span>
            <AppIcon name="filter_list" className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-600" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full appearance-none rounded-xl border border-slate-200 bg-surface-50 py-2.5 pl-10 pr-8 text-sm text-slate-800 outline-none transition-all focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
            >
              <option value="">Semua Status</option>
              <option value="PENDING">Menunggu</option>
              <option value="APPROVED">Disetujui</option>
              <option value="REJECTED">Ditolak</option>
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
        </div>
      </div>

      {/* Data */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft">
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          errorState
        ) : (
          <ResponsiveDataView
            items={leaves}
            getKey={(item) => item.id}
            emptyState={emptyState}
            headers={
              <tr className="border-b border-slate-100 bg-surface-50 text-xs font-bold uppercase tracking-wider text-slate-600">
                <th className="px-6 py-4">Nama</th>
                <th className="px-6 py-4">NIP</th>
                <th className="px-6 py-4">Tipe</th>
                <th className="px-6 py-4">Tanggal Mulai</th>
                <th className="px-6 py-4">Tanggal Selesai</th>
                <th className="px-6 py-4">Alasan</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Aksi</th>
              </tr>
            }
            renderTableRow={(leave) => {
              return (
                <tr key={leave.id} className="transition-colors hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-brand-primary/10">
                        <AppIcon name="person" className="h-4 w-4 text-brand-600" />
                      </div>
                      <span className="font-medium">{leave.employee?.fullName || '-'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-slate-600">{leave.employee?.nip || '-'}</td>
                  <td className="px-6 py-4 text-slate-700">{TYPE_LABEL[leave.type] || leave.type}</td>
                  <td className="px-6 py-4 text-slate-600">{formatLeaveDate(leave.startDate)}</td>
                  <td className="px-6 py-4 text-slate-600">{formatLeaveDate(leave.endDate)}</td>
                  <td className="max-w-[180px] truncate px-6 py-4 text-slate-600">{leave.reason || '-'}</td>
                  <td className="px-6 py-4">{getLeaveStatusBadge(leave.status)}</td>
                  <td className="px-6 py-4">
                    {leave.status === 'PENDING' ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setActionModal({ leave, action: 'approve' })}
                          className="rounded-xl p-2 text-emerald-700 transition-colors hover:bg-emerald-50"
                          aria-label={`Setujui izin ${leave.employee?.fullName || ''}`}
                          title="Setujui"
                        >
                          <AppIcon name="check_circle" className="h-5 w-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setActionModal({ leave, action: 'reject' })}
                          className="rounded-xl p-2 text-rose-700 transition-colors hover:bg-rose-50"
                          aria-label={`Tolak izin ${leave.employee?.fullName || ''}`}
                          title="Tolak"
                        >
                          <AppIcon name="cancel" className="h-5 w-5" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500">
                        {leave.reviewer?.email || '-'}
                      </span>
                    )}
                  </td>
                </tr>
              );
            }}
            renderMobileCard={(leave) => {
              return (
                <article className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate font-semibold text-slate-900">{leave.employee?.fullName || 'Karyawan'}</h2>
                      <p className="font-mono text-sm text-slate-600">{leave.employee?.nip || '-'}</p>
                    </div>
                    {getLeaveStatusBadge(leave.status)}
                  </div>
                  <dl className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <dt className="font-semibold text-slate-700">Tipe</dt>
                      <dd className="text-slate-600">{TYPE_LABEL[leave.type] || leave.type}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-slate-700">Mulai</dt>
                      <dd className="text-slate-600">{formatLeaveDate(leave.startDate)}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-slate-700">Selesai</dt>
                      <dd className="text-slate-600">{formatLeaveDate(leave.endDate)}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-slate-700">Alasan</dt>
                      <dd className="line-clamp-2 text-slate-600">{leave.reason || '-'}</dd>
                    </div>
                  </dl>
                  {leave.status === 'PENDING' ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setActionModal({ leave, action: 'approve' })}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
                      >
                        <AppIcon name="check_circle" className="h-4 w-4" />
                        Setujui
                      </button>
                      <button
                        type="button"
                        onClick={() => setActionModal({ leave, action: 'reject' })}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
                      >
                        <AppIcon name="cancel" className="h-4 w-4" />
                        Tolak
                      </button>
                    </div>
                  ) : (
                    leave.reviewer?.email && (
                      <div className="rounded-xl bg-surface-50 p-3">
                        <p className="text-xs text-slate-500">
                          Ditinjau oleh: <span className="font-medium text-slate-700">{leave.reviewer.email}</span>
                        </p>
                      </div>
                    )
                  )}
                </article>
              );
            }}
          />
        )}

        {/* Pagination */}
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
            <span className="text-center text-sm font-medium text-slate-600">
              Halaman {page} dari {totalPages}
            </span>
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

      {/* Confirmation Modal */}
      <Modal
        open={!!actionModal}
        onClose={() => {
          if (!actionSaving) setActionModal(null);
        }}
        title={actionModal?.action === 'approve' ? 'Setujui Permohonan' : 'Tolak Permohonan'}
      >
        {actionModal && (
          <div className="space-y-5">
            {actionError && (
              <AlertBanner variant="error" title="Gagal" message={actionError} onDismiss={() => setActionError('')} />
            )}
            <div className="rounded-xl bg-surface-50 p-4">
              <p className="text-sm font-semibold text-slate-800">
                {actionModal.leave.employee?.fullName || 'Karyawan'}
              </p>
              <p className="font-mono text-xs text-slate-600">
                {actionModal.leave.employee?.nip || '-'} &middot; {TYPE_LABEL[actionModal.leave.type] || actionModal.leave.type}
              </p>
              <p className="mt-2 text-sm text-slate-600">
                {formatLeaveDate(actionModal.leave.startDate)} &mdash; {formatLeaveDate(actionModal.leave.endDate)}
              </p>
              <p className="mt-1 text-sm text-slate-500">{actionModal.leave.reason}</p>
            </div>
            <p className="text-sm text-slate-700">
              {actionModal.action === 'approve'
                ? 'Apakah Anda yakin ingin menyetujui permohonan ini?'
                : 'Apakah Anda yakin ingin menolak permohonan ini?'}
            </p>
            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setActionModal(null)}
                disabled={actionSaving}
                className="rounded-xl border border-slate-200 px-5 py-2.5 font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleAction}
                disabled={actionSaving}
                className={
                  actionModal.action === 'approve'
                    ? 'flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50'
                    : 'flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 font-medium text-white transition-colors hover:bg-rose-700 disabled:opacity-50'
                }
              >
                {actionSaving ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : actionModal.action === 'approve' ? (
                  <AppIcon name="check_circle" className="h-4 w-4" />
                ) : (
                  <AppIcon name="cancel" className="h-4 w-4" />
                )}
                {actionModal.action === 'approve' ? 'Setujui' : 'Tolak'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
