import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { attendanceApi } from '../../api/attendance.api';
import AlertBanner from '../../components/common/AlertBanner';
import AppIcon from '../../components/common/AppIcon';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ResponsiveDataView from '../../components/common/ResponsiveDataView';
import type { Attendance } from '../../types/attendance.types';
import { getErrorMessage } from '../../utils/errorMessage';
import { getStatusBadge, formatTimePlaceholder as formatTime, formatDate, formatDay, getDuration } from '../../utils/attendanceHelpers';

export default function EmployeeDashboard() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [todayAttendance, setTodayAttendance] = useState<Attendance | null>(null);
  const [recentAttendance, setRecentAttendance] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [dataError, setDataError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [checkOutLoading, setCheckOutLoading] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setDataError('');
    try {
      const now = new Date();
      const month = now.getMonth() + 1;
      const year = now.getFullYear();
      const data = await attendanceApi.getMy({ month, year });
      const records = data.data || data;
      setRecentAttendance(records);

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayRecord = records.find((a: Attendance) => {
        const aDate = new Date(a.date);
        aDate.setHours(0, 0, 0, 0);
        return aDate.getTime() === today.getTime();
      });
      setTodayAttendance(todayRecord || null);
    } catch (err) {
      setRecentAttendance([]);
      setTodayAttendance(null);
      setDataError(getErrorMessage(err, 'Gagal memuat data absensi Anda.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(fetchData);
  }, [fetchData]);

  const handleCheckIn = () => {
    navigate('/employee/attendance');
  };

  const handleCheckOut = () => {
    navigate('/employee/attendance');
  };

  const getStatusLabel = () => {
    if (!todayAttendance) return 'Menunggu';
    if (todayAttendance.checkOut) return 'Selesai';
    return 'Sedang Bekerja';
  };

  const getHeroBadge = () => {
    if (!todayAttendance) return { text: 'Belum Absen Hari Ini', color: 'bg-white/15 text-white border-white/30' };
    if (todayAttendance.checkOut) return { text: 'Absensi Selesai', color: 'bg-emerald-500/20 text-emerald-100 border-emerald-400/30' };
    return { text: 'Sedang Bekerja', color: 'bg-blue-500/20 text-blue-100 border-blue-400/30' };
  };

  const presentCount = recentAttendance.filter((a) => a.status === 'PRESENT').length;
  const lateCount = recentAttendance.filter((a) => a.status === 'LATE').length;
  const totalCount = recentAttendance.length;
  const attendancePercent = totalCount > 0 ? Math.round(((presentCount + lateCount) / totalCount) * 100) : 0;

  const clockHours = currentTime.getHours().toString().padStart(2, '0');
  const clockMinutes = currentTime.getMinutes().toString().padStart(2, '0');
  const clockSeconds = currentTime.getSeconds().toString().padStart(2, '0');

  const historyEmptyState = (
    <EmptyState
      icon="event_busy"
      title="Belum ada riwayat absensi"
      description="Riwayat tujuh hari terakhir akan muncul setelah Anda melakukan absensi."
    />
  );

  const historyErrorState = (
    <EmptyState
      icon="cloud_off"
      title="Riwayat absensi gagal dimuat"
      description={dataError}
      action={{ label: 'Coba lagi', onClick: fetchData }}
    />
  );

  if (loading) {
    return <LoadingSpinner />;
  }

  const heroBadge = getHeroBadge();

  return (
    <div className="space-y-6 sm:space-y-8">
      <section className="gradient-mesh relative flex flex-col items-start justify-between gap-5 overflow-hidden rounded-2xl p-5 text-white shadow-floating sm:rounded-3xl sm:p-8 md:flex-row md:items-center">
        <div className="relative z-10">
          <div className={`mb-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold backdrop-blur-md sm:mb-4 ${heroBadge.color}`}>
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            {heroBadge.text}
          </div>
          <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Halo, {user?.employee?.fullName}!</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3 font-medium text-white/85">
            <span className="flex items-center gap-1.5">
              <AppIcon name="code" className="h-4 w-4" />
              {user?.employee?.position}
            </span>
            <span className="h-1 w-1 rounded-full bg-white/50" aria-hidden="true" />
            <span>{user?.employee?.department}</span>
            <span className="h-1 w-1 rounded-full bg-white/50" aria-hidden="true" />
            <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-sm">{user?.employee?.nip}</span>
          </div>
        </div>
        <div className="relative z-10 text-left md:text-right">
          <div className="font-mono text-4xl font-bold tracking-normal sm:text-5xl">
            {clockHours}:{clockMinutes}<span className="text-2xl text-white/70">:{clockSeconds}</span>
          </div>
          <p className="mt-1 font-medium text-white/85">
            {currentTime.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
      </section>

      {dataError && <AlertBanner variant="error" title="Data gagal dimuat" message={dataError} action={{ label: 'Coba lagi', onClick: fetchData }} />}
      {actionError && <AlertBanner variant="error" title="Aksi gagal" message={actionError} onDismiss={() => setActionError('')} />}
      {actionMessage && <AlertBanner variant="success" title="Berhasil" message={actionMessage} onDismiss={() => setActionMessage('')} />}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-4 lg:gap-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 md:col-span-3 lg:gap-6">
          <div className="flex flex-col justify-center rounded-2xl border-l-4 border-brand-primary bg-white p-5 shadow-soft">
            <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-slate-600">Status Hari Ini</p>
            <p className="text-2xl font-bold text-slate-800">{getStatusLabel()}</p>
          </div>
          <div className="flex flex-col justify-center rounded-2xl border-l-4 border-slate-300 bg-white p-5 shadow-soft">
            <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-slate-600">Jam Masuk</p>
            <p className={`font-mono text-2xl font-bold ${todayAttendance?.checkIn ? 'text-slate-800' : 'text-slate-600'}`}>
              {formatTime(todayAttendance?.checkIn)}
            </p>
          </div>
          <div className="flex flex-col justify-center rounded-2xl border-l-4 border-slate-300 bg-white p-5 shadow-soft">
            <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-slate-600">Jam Pulang</p>
            <p className={`font-mono text-2xl font-bold ${todayAttendance?.checkOut ? 'text-slate-800' : 'text-slate-600'}`}>
              {formatTime(todayAttendance?.checkOut)}
            </p>
          </div>
        </div>

        <div className="flex md:col-span-1">
          {!todayAttendance && (
            <button
              type="button"
              onClick={handleCheckIn}
              className="pulse-subtle flex w-full flex-col items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand-primary to-brand-secondary p-6 text-white shadow-floating transition-all hover:shadow-lg active:scale-95"
            >
              <AppIcon name="login" className="h-10 w-10 transition-transform group-hover:translate-x-1" />
              <span className="text-lg font-bold tracking-wide">Absen Masuk</span>
            </button>
          )}
          {todayAttendance && !todayAttendance.checkOut && (
            <button
              type="button"
              onClick={handleCheckOut}
              disabled={checkOutLoading}
              className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 p-6 text-white shadow-floating transition-all hover:shadow-lg active:scale-95 disabled:opacity-50"
            >
              {checkOutLoading ? (
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-white/30 border-t-white" />
              ) : (
                <>
                  <AppIcon name="logout" className="h-10 w-10" />
                  <span className="text-lg font-bold tracking-wide">Absen Pulang</span>
                </>
              )}
            </button>
          )}
          {todayAttendance?.checkOut && (
            <div className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-brand-primary p-6 text-white">
              <AppIcon name="check_circle" className="h-10 w-10" />
              <span className="text-lg font-bold tracking-wide">Selesai</span>
            </div>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
        <section className="lg:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft">
            <div className="flex items-center justify-between border-b border-slate-100 bg-surface-50 px-5 py-4 sm:px-6 sm:py-5">
              <h3 className="text-lg font-bold text-slate-800">Riwayat Absensi 7 Hari Terakhir</h3>
              <Link to="/employee/attendance" className="text-sm font-semibold text-brand-600 transition-colors hover:text-brand-dark">
                Lihat Semua
              </Link>
            </div>
            {dataError ? (
              historyErrorState
            ) : (
              <ResponsiveDataView
                items={recentAttendance.slice(0, 7)}
                getKey={(item) => item.id}
                emptyState={historyEmptyState}
                headers={
                  <tr className="border-b border-slate-100 bg-surface-50 text-xs font-bold uppercase tracking-wider text-slate-600">
                    <th className="px-6 py-4">Tanggal</th>
                    <th className="px-6 py-4">Hari</th>
                    <th className="px-6 py-4">Jam Masuk</th>
                    <th className="px-6 py-4">Jam Pulang</th>
                    <th className="px-6 py-4">Durasi</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                }
                renderTableRow={(a) => (
                  <tr key={a.id} className="transition-colors hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium">{formatDate(a.date)}</td>
                    <td className="px-6 py-4">{formatDay(a.date)}</td>
                    <td className={`px-6 py-4 font-mono font-medium ${a.status === 'LATE' ? 'text-rose-700' : 'text-brand-600'}`}>{formatTime(a.checkIn)}</td>
                    <td className="px-6 py-4 font-mono">{formatTime(a.checkOut)}</td>
                    <td className="px-6 py-4 text-slate-600">{getDuration(a)}</td>
                    <td className="px-6 py-4">{getStatusBadge(a.status)}</td>
                  </tr>
                )}
                renderMobileCard={(a) => (
                  <article className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="font-semibold text-slate-900">{formatDate(a.date)}</h4>
                        <p className="text-sm text-slate-600">{formatDay(a.date)} - Durasi {getDuration(a)}</p>
                      </div>
                      {getStatusBadge(a.status)}
                    </div>
                    <dl className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <dt className="font-semibold text-slate-700">Masuk</dt>
                        <dd className={`font-mono font-semibold ${a.status === 'LATE' ? 'text-rose-700' : 'text-brand-600'}`}>{formatTime(a.checkIn)}</dd>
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
        </section>

        <section className="flex flex-col gap-6 lg:col-span-1">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft sm:p-6">
            <h3 className="mb-6 text-lg font-bold text-slate-800">Ringkasan Bulan Ini</h3>
            <div className="relative mb-6 flex items-center justify-center">
              <div
                className="relative flex h-32 w-32 items-center justify-center rounded-full"
                style={{ background: `conic-gradient(#00897B 0% ${attendancePercent}%, #f59e0b ${attendancePercent}% ${attendancePercent + lateCount}%, #ef4444 ${attendancePercent + lateCount}% 100%)` }}
              >
                <div className="absolute flex h-24 w-24 flex-col items-center justify-center rounded-full bg-white">
                  <span className="text-3xl font-bold text-slate-800">{attendancePercent}%</span>
                  <span className="text-[10px] font-bold uppercase text-slate-600">Kehadiran</span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-100 bg-surface-50 p-3">
                <div className="mb-1 flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="text-xs font-semibold text-slate-600">Hadir</span>
                </div>
                <span className="text-lg font-bold text-slate-800">{presentCount} Hari</span>
              </div>
              <div className="rounded-xl border border-slate-100 bg-surface-50 p-3">
                <div className="mb-1 flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-amber-500" />
                  <span className="text-xs font-semibold text-slate-600">Telat</span>
                </div>
                <span className="text-lg font-bold text-slate-800">{lateCount} Hari</span>
              </div>
              <div className="rounded-xl border border-slate-100 bg-surface-50 p-3">
                <div className="mb-1 flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-rose-500" />
                  <span className="text-xs font-semibold text-slate-600">Absen</span>
                </div>
                <span className="text-lg font-bold text-slate-800">{totalCount - presentCount - lateCount} Hari</span>
              </div>
              <div className="rounded-xl border border-slate-100 bg-surface-50 p-3">
                <div className="mb-1 flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-blue-500" />
                  <span className="text-xs font-semibold text-slate-600">Total</span>
                </div>
                <span className="text-lg font-bold text-slate-800">{totalCount} Hari</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
