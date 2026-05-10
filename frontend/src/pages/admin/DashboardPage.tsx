import { useState, useEffect, useCallback } from 'react';
import { attendanceApi } from '../../api/attendance.api';
import AlertBanner from '../../components/common/AlertBanner';
import AppIcon from '../../components/common/AppIcon';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ResponsiveDataView from '../../components/common/ResponsiveDataView';
import type { Attendance, TodaySummary } from '../../types/attendance.types';
import { getErrorMessage } from '../../utils/errorMessage';

export default function AdminDashboard() {
  const [summary, setSummary] = useState<TodaySummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSummary = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await attendanceApi.getTodaySummary();
      setSummary(data.data || data);
    } catch (err) {
      setSummary(null);
      setError(getErrorMessage(err, 'Gagal memuat ringkasan kehadiran hari ini.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(fetchSummary);
  }, [fetchSummary]);

  const formatTime = (dateStr: string | null | undefined) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  };

  const totalEmployees = summary?.totalEmployees || 0;
  const totalAttendance = summary?.totalAttendance || 0;
  const presentCount = summary?.presentCount || 0;
  const lateCount = summary?.lateCount || 0;
  const notAttended = Math.max(totalEmployees - totalAttendance, 0);
  const attendancePercent = totalEmployees > 0 ? Math.round((totalAttendance / totalEmployees) * 100) : 0;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PRESENT':
        return <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">Hadir</span>;
      case 'LATE':
        return <span className="inline-flex rounded-full border border-amber-200 bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">Terlambat</span>;
      case 'ABSENT':
        return <span className="inline-flex rounded-full border border-rose-200 bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-700">Absen</span>;
      default:
        return <span className="inline-flex rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">Tidak diketahui</span>;
    }
  };

  const emptyAttendance = (
    <EmptyState
      icon="event_available"
      title="Belum ada data absensi hari ini"
      description="Data akan muncul setelah karyawan melakukan absensi."
    />
  );

  const errorState = (
    <EmptyState
      icon="cloud_off"
      title="Absensi hari ini gagal dimuat"
      description={error}
      action={{ label: 'Coba lagi', onClick: fetchSummary }}
    />
  );

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <section className="gradient-mesh relative overflow-hidden rounded-2xl p-5 text-white shadow-floating sm:rounded-3xl sm:p-8">
        <div className="relative z-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md sm:mb-4">
            <AppIcon name="admin_panel_settings" className="h-4 w-4" />
            Admin Panel
          </div>
          <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Dashboard Admin</h1>
          <p className="mt-2 font-medium text-white/85">Pantau kehadiran dan kelola karyawan Anda</p>
        </div>
      </section>

      {error && (
        <AlertBanner
          variant="error"
          title="Ringkasan gagal dimuat"
          message={error}
          action={{ label: 'Coba lagi', onClick: fetchSummary }}
        />
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        <div className="flex items-center gap-4 rounded-2xl border-l-4 border-brand-primary bg-white p-5 shadow-soft">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-brand-primary/10">
            <AppIcon name="group" className="h-5 w-5 text-brand-600" />
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-slate-600">Total Karyawan</p>
            <p className="text-2xl font-bold text-slate-800">{totalEmployees}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border-l-4 border-amber-500 bg-white p-5 shadow-soft">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-amber-50">
            <AppIcon name="schedule" className="h-5 w-5 text-amber-600" />
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-slate-600">Terlambat</p>
            <p className="text-2xl font-bold text-slate-800">{lateCount}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border-l-4 border-emerald-500 bg-white p-5 shadow-soft">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-50">
            <AppIcon name="how_to_reg" className="h-5 w-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-slate-600">Karyawan Hadir</p>
            <p className="text-2xl font-bold text-slate-800">{presentCount}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border-l-4 border-rose-500 bg-white p-5 shadow-soft">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-rose-50">
            <AppIcon name="person_off" className="h-5 w-5 text-rose-600" />
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-slate-600">Belum Absen</p>
            <p className="text-2xl font-bold text-slate-800">{notAttended}</p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft">
            <div className="flex items-center gap-3 border-b border-slate-100 bg-surface-50 px-5 py-4 sm:px-6 sm:py-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-primary/10">
                <AppIcon name="today" className="h-5 w-5 text-brand-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">Absensi Hari Ini</h3>
            </div>
            {error ? (
              errorState
            ) : (
              <ResponsiveDataView
                items={summary?.attendance || []}
                getKey={(item) => item.id}
                emptyState={emptyAttendance}
                headers={
                  <tr className="border-b border-slate-100 bg-surface-50 text-xs font-bold uppercase tracking-wider text-slate-600">
                    <th className="px-6 py-4">Nama</th>
                    <th className="px-6 py-4">NIP</th>
                    <th className="px-6 py-4">Departemen</th>
                    <th className="px-6 py-4">Jam Masuk</th>
                    <th className="px-6 py-4">Jam Pulang</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                }
                renderTableRow={(a: Attendance) => (
                  <tr key={a.id} className="transition-colors hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium">{a.employee?.fullName || '-'}</td>
                    <td className="px-6 py-4 font-mono text-slate-600">{a.employee?.nip || '-'}</td>
                    <td className="px-6 py-4 text-slate-600">{a.employee?.department || '-'}</td>
                    <td className="px-6 py-4 font-mono font-medium text-brand-600">{formatTime(a.checkIn)}</td>
                    <td className="px-6 py-4 font-mono">{formatTime(a.checkOut)}</td>
                    <td className="px-6 py-4">{getStatusBadge(a.status)}</td>
                  </tr>
                )}
                renderMobileCard={(a: Attendance) => (
                  <article className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h4 className="truncate font-semibold text-slate-900">{a.employee?.fullName || 'Karyawan'}</h4>
                        <p className="font-mono text-sm text-slate-600">{a.employee?.nip || '-'}</p>
                      </div>
                      {getStatusBadge(a.status)}
                    </div>
                    <dl className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <dt className="font-semibold text-slate-700">Departemen</dt>
                        <dd className="text-slate-600">{a.employee?.department || '-'}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-700">Masuk</dt>
                        <dd className="font-mono font-semibold text-brand-600">{formatTime(a.checkIn)}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-slate-700">Pulang</dt>
                        <dd className="font-mono text-slate-700">{formatTime(a.checkOut)}</dd>
                      </div>
                    </dl>
                  </article>
                )}
              />
            )}
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft sm:p-6">
            <h3 className="mb-6 text-lg font-bold text-slate-800">Tingkat Kehadiran</h3>
            <div className="relative mb-6 flex items-center justify-center">
              <div
                className="relative flex h-36 w-36 items-center justify-center rounded-full"
                style={{ background: `conic-gradient(#00897B 0% ${attendancePercent}%, #e2e8f0 ${attendancePercent}% 100%)` }}
              >
                <div className="absolute flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white">
                  <span className="text-3xl font-bold text-slate-800">{attendancePercent}%</span>
                  <span className="text-[10px] font-bold uppercase text-slate-600">Kehadiran</span>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="text-sm font-medium text-slate-700">Hadir</span>
                </div>
                <span className="text-sm font-bold text-emerald-700">{totalAttendance} orang</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-rose-100 bg-rose-50 p-3">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-rose-500" />
                  <span className="text-sm font-medium text-slate-700">Belum Absen</span>
                </div>
                <span className="text-sm font-bold text-rose-700">{notAttended} orang</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
