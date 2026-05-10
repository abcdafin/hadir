import { useState, useEffect, useCallback } from 'react';
import { leaveApi } from '../../api/leave.api';
import AlertBanner from '../../components/common/AlertBanner';
import AppIcon from '../../components/common/AppIcon';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import type { Leave } from '../../types/leave.types';
import { getErrorMessage } from '../../utils/errorMessage';

const TYPE_OPTIONS = [
  { value: 'SICK', label: 'Sakit' },
  { value: 'PERSONAL', label: 'Izin Pribadi' },
  { value: 'ANNUAL', label: 'Cuti Tahunan' },
] as const;

const TYPE_LABELS: Record<string, string> = {
  SICK: 'Sakit',
  PERSONAL: 'Izin Pribadi',
  ANNUAL: 'Cuti Tahunan',
};

const STATUS_CONFIG: Record<string, { label: string; classes: string }> = {
  PENDING: {
    label: 'Menunggu',
    classes: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  APPROVED: {
    label: 'Disetujui',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  REJECTED: {
    label: 'Ditolak',
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function LeavePage() {
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');

  const [type, setType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const [detailModal, setDetailModal] = useState<Leave | null>(null);

  const fetchLeaves = useCallback(async () => {
    setLoading(true);
    setListError('');
    try {
      const res = await leaveApi.getMy();
      setLeaves(res.data || res);
    } catch (err) {
      setLeaves([]);
      setListError(getErrorMessage(err, 'Gagal memuat riwayat izin/cuti. Periksa koneksi lalu coba lagi.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(fetchLeaves);
  }, [fetchLeaves]);

  const resetForm = () => {
    setType('');
    setStartDate('');
    setEndDate('');
    setReason('');
    setFormError('');
    setFormSuccess('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!type) {
      setFormError('Pilih jenis izin/cuti terlebih dahulu.');
      return;
    }
    if (!startDate) {
      setFormError('Tanggal mulai wajib diisi.');
      return;
    }
    if (!endDate) {
      setFormError('Tanggal selesai wajib diisi.');
      return;
    }
    if (new Date(endDate) < new Date(startDate)) {
      setFormError('Tanggal selesai tidak boleh sebelum tanggal mulai.');
      return;
    }
    if (!reason.trim()) {
      setFormError('Alasan wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      await leaveApi.request({
        type,
        startDate,
        endDate,
        reason: reason.trim(),
      });
      setFormSuccess('Pengajuan izin/cuti berhasil dikirim.');
      resetForm();
      fetchLeaves();
    } catch (err) {
      setFormError(getErrorMessage(err, 'Gagal mengirim pengajuan. Coba lagi beberapa saat lagi.'));
    } finally {
      setSubmitting(false);
    }
  };

  const renderStatusBadge = (status: string) => {
    const cfg = STATUS_CONFIG[status] ?? { label: status, classes: 'bg-slate-50 text-slate-700 border-slate-200' };
    return (
      <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cfg.classes}`}>
        {status === 'PENDING' && <AppIcon name="schedule" className="h-3 w-3" />}
        {status === 'APPROVED' && <AppIcon name="check_circle" className="h-3 w-3" />}
        {status === 'REJECTED' && <AppIcon name="cancel" className="h-3 w-3" />}
        {cfg.label}
      </span>
    );
  };

  const pendingCount = leaves.filter((l) => l.status === 'PENDING').length;
  const approvedCount = leaves.filter((l) => l.status === 'APPROVED').length;
  const rejectedCount = leaves.filter((l) => l.status === 'REJECTED').length;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Hero Section */}
      <section className="gradient-mesh relative overflow-hidden rounded-2xl p-5 text-white shadow-floating sm:rounded-3xl sm:p-8">
        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md sm:mb-4">
              <AppIcon name="event_note" className="h-4 w-4" />
              Form Pengajuan
            </div>
            <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Pengajuan Izin/Cuti</h1>
            <p className="mt-2 font-medium text-white/85">Ajukan permohonan izin atau cuti dan pantau status persetujuan</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-white/20 bg-white/10 px-5 py-3 backdrop-blur-md">
              <p className="text-xs font-medium text-white/70">Total Pengajuan</p>
              <p className="text-2xl font-bold">{leaves.length}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
        {/* Form Section */}
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft">
            <div className="flex items-center gap-3 border-b border-slate-100 bg-surface-50 px-5 py-4 sm:px-6 sm:py-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-primary/10">
                <AppIcon name="edit_note" className="h-5 w-5 text-brand-600" />
              </div>
              <h2 className="text-lg font-bold text-slate-800">Form Pengajuan</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-8">
              {formError && <AlertBanner variant="error" title="Gagal" message={formError} onDismiss={() => setFormError('')} />}
              {formSuccess && <AlertBanner variant="success" title="Berhasil" message={formSuccess} onDismiss={() => setFormSuccess('')} autoDismissMs={5000} />}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
                {/* Type Select */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="leave-type">
                    Jenis Izin/Cuti <span className="text-rose-600">*</span>
                  </label>
                  <select
                    id="leave-type"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-surface-50 px-4 py-3 text-slate-800 outline-none transition-all focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
                  >
                    <option value="">-- Pilih Jenis --</option>
                    {TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                {/* Start Date */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="leave-start">
                    Tanggal Mulai <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="leave-start"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-surface-50 px-4 py-3 text-slate-800 outline-none transition-all focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
                  />
                </div>

                {/* End Date */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="leave-end">
                    Tanggal Selesai <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="leave-end"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-surface-50 px-4 py-3 text-slate-800 outline-none transition-all focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
                  />
                </div>

                {/* Reason */}
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="leave-reason">
                    Alasan <span className="text-rose-600">*</span>
                  </label>
                  <textarea
                    id="leave-reason"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={4}
                    maxLength={500}
                    placeholder="Jelaskan alasan pengajuan izin/cuti..."
                    className="w-full resize-none rounded-xl border border-slate-200 bg-surface-50 px-4 py-3 text-slate-800 outline-none transition-all placeholder:text-slate-500 focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary py-3.5 font-semibold text-white shadow-floating transition-all duration-300 hover:shadow-lg active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {submitting ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                  <>
                    <AppIcon name="send" className="h-5 w-5" />
                    Kirim Pengajuan
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-6 lg:col-span-1">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft sm:p-6">
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-600">Ringkasan Status</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-amber-100 bg-amber-50 p-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100">
                    <AppIcon name="schedule" className="h-4 w-4 text-amber-700" />
                  </div>
                  <span className="text-sm font-medium text-slate-700">Menunggu</span>
                </div>
                <span className="text-lg font-bold text-amber-700">{pendingCount}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100">
                    <AppIcon name="check_circle" className="h-4 w-4 text-emerald-700" />
                  </div>
                  <span className="text-sm font-medium text-slate-700">Disetujui</span>
                </div>
                <span className="text-lg font-bold text-emerald-700">{approvedCount}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-rose-100 bg-rose-50 p-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-100">
                    <AppIcon name="cancel" className="h-4 w-4 text-rose-700" />
                  </div>
                  <span className="text-sm font-medium text-slate-700">Ditolak</span>
                </div>
                <span className="text-lg font-bold text-rose-700">{rejectedCount}</span>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-brand-dark p-5 text-white shadow-floating sm:p-6">
            <div className="relative z-10">
              <AppIcon name="tips_and_updates" className="mb-3 h-8 w-8 text-brand-secondary" />
              <h3 className="mb-2 text-lg font-bold">Informasi</h3>
              <p className="text-sm leading-6 text-white/80">
                Pengajuan cuti tahunan sebaiknya diajukan minimal 3 hari sebelumnya. Jelaskan alasan dengan jelas agar proses persetujuan lebih cepat.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Leave History */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft">
        <div className="flex items-center gap-3 border-b border-slate-100 bg-surface-50 px-5 py-4 sm:px-6 sm:py-5">
          <h2 className="text-lg font-bold text-slate-800">Riwayat Pengajuan</h2>
        </div>

        {listError && !loading && (
          <div className="p-4">
            <AlertBanner
              variant="error"
              title="Riwayat gagal dimuat"
              message={listError}
              action={{ label: 'Coba lagi', onClick: fetchLeaves }}
            />
          </div>
        )}

        {loading ? (
          <LoadingSpinner />
        ) : listError ? (
          <div className="p-6">
            <EmptyState
              icon="cloud_off"
              title="Riwayat pengajuan gagal dimuat"
              description={listError}
              action={{ label: 'Coba lagi', onClick: fetchLeaves }}
            />
          </div>
        ) : leaves.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon="event_busy"
              title="Belum ada pengajuan"
              description="Ajukan izin atau cuti melalui form di atas untuk memulai."
            />
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100 bg-surface-50 text-xs font-bold uppercase tracking-wider text-slate-600">
                    <th className="px-6 py-4 text-left">Jenis</th>
                    <th className="px-6 py-4 text-left">Tanggal Mulai</th>
                    <th className="px-6 py-4 text-left">Tanggal Selesai</th>
                    <th className="px-6 py-4 text-left">Alasan</th>
                    <th className="px-6 py-4 text-left">Status</th>
                    <th className="px-6 py-4 text-left">Detail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {leaves.map((leave) => (
                    <tr key={leave.id} className="transition-colors hover:bg-slate-50">
                      <td className="px-6 py-4 font-medium text-slate-800">
                        {TYPE_LABELS[leave.type] ?? leave.type}
                      </td>
                      <td className="px-6 py-4 text-slate-600">{formatDate(leave.startDate)}</td>
                      <td className="px-6 py-4 text-slate-600">{formatDate(leave.endDate)}</td>
                      <td className="max-w-[200px] truncate px-6 py-4 text-slate-600">{leave.reason}</td>
                      <td className="px-6 py-4">{renderStatusBadge(leave.status)}</td>
                      <td className="px-6 py-4">
                        <button
                          type="button"
                          onClick={() => setDetailModal(leave)}
                          className="flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-primary/10"
                        >
                          <AppIcon name="visibility" className="h-4 w-4" />
                          Lihat
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-4 p-4 md:hidden">
              {leaves.map((leave) => (
                <article key={leave.id} className="space-y-3 rounded-xl border border-slate-100 bg-white p-4 shadow-soft">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-slate-900">{TYPE_LABELS[leave.type] ?? leave.type}</h3>
                      <p className="text-sm text-slate-600">
                        {formatDate(leave.startDate)} — {formatDate(leave.endDate)}
                      </p>
                    </div>
                    {renderStatusBadge(leave.status)}
                  </div>
                  <p className="line-clamp-2 text-sm text-slate-600">{leave.reason}</p>
                  <button
                    type="button"
                    onClick={() => setDetailModal(leave)}
                    className="flex items-center gap-1 text-sm font-semibold text-brand-600 transition-colors hover:text-brand-700"
                  >
                    <AppIcon name="visibility" className="h-4 w-4" />
                    Lihat Detail
                  </button>
                </article>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Detail Modal */}
      <Modal open={!!detailModal} onClose={() => setDetailModal(null)} title="Detail Pengajuan">
        {detailModal && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-100 bg-surface-50 p-4">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">Jenis</p>
                <p className="font-semibold text-slate-800">{TYPE_LABELS[detailModal.type] ?? detailModal.type}</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-surface-50 p-4">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">Status</p>
                {renderStatusBadge(detailModal.status)}
              </div>
              <div className="rounded-xl border border-slate-100 bg-surface-50 p-4">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">Tanggal Mulai</p>
                <p className="font-semibold text-slate-800">{formatDate(detailModal.startDate)}</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-surface-50 p-4">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">Tanggal Selesai</p>
                <p className="font-semibold text-slate-800">{formatDate(detailModal.endDate)}</p>
              </div>
            </div>
            <div className="rounded-xl border border-slate-100 bg-surface-50 p-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Alasan</p>
              <p className="text-sm leading-6 text-slate-800">{detailModal.reason}</p>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Diajukan: {formatDate(detailModal.createdAt)}</span>
              {detailModal.updatedAt !== detailModal.createdAt && (
                <span>Diperbarui: {formatDate(detailModal.updatedAt)}</span>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
