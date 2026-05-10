import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { attendanceApi } from '../../api/attendance.api';
import AlertBanner from '../../components/common/AlertBanner';
import AppIcon from '../../components/common/AppIcon';
import AuthenticatedImage from '../../components/common/AuthenticatedImage';
import CameraCapture from '../../components/common/CameraCapture';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import ResponsiveDataView from '../../components/common/ResponsiveDataView';
import type { Attendance } from '../../types/attendance.types';
import { getErrorMessage } from '../../utils/errorMessage';
import { exportAttendanceCsv } from '../../utils/csvExport';
import { getStatusBadge, formatTime, formatDate, getDuration } from '../../utils/attendanceHelpers';

export default function AttendancePage() {
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [historyError, setHistoryError] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [photoModal, setPhotoModal] = useState<Attendance | null>(null);
  const [checkOutLoading, setCheckOutLoading] = useState(false);
  const [checkOutPhoto, setCheckOutPhoto] = useState<File | null>(null);
  const [checkOutPhotoPreview, setCheckOutPhotoPreview] = useState<string | null>(null);
  const [cameraMode, setCameraMode] = useState(false);
  const [checkOutCameraMode, setCheckOutCameraMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const checkOutFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchAttendance = useCallback(async () => {
    setLoading(true);
    setHistoryError('');
    try {
      const data = await attendanceApi.getMy({ month: selectedMonth, year: selectedYear });
      setAttendance(data.data || data);
    } catch (err) {
      setAttendance([]);
      setHistoryError(getErrorMessage(err, 'Gagal memuat riwayat absensi. Periksa koneksi lalu coba lagi.'));
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    void Promise.resolve().then(fetchAttendance);
  }, [fetchAttendance]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFormError('');
    setFormSuccess('');

    if (!file.type.match(/image\/(jpg|jpeg|png)$/)) {
      setFormError('Hanya file gambar JPG atau PNG yang diperbolehkan.');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError('Ukuran file maksimal 5MB.');
      e.target.value = '';
      return;
    }

    setPhoto(file);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const clearPhoto = () => {
    setPhoto(null);
    setPhotoPreview(null);
    setCameraMode(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const todayAttendance = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return attendance.find((a) => {
      const aDate = new Date(a.date);
      aDate.setHours(0, 0, 0, 0);
      return aDate.getTime() === today.getTime();
    }) || null;
  }, [attendance]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!photo) {
      setFormError('Upload foto terlebih dahulu untuk mengirim absensi.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('photo', photo);
      if (notes) formData.append('notes', notes);
      await attendanceApi.checkIn(formData);
      clearPhoto();
      setNotes('');
      setFormSuccess('Absen masuk berhasil disimpan.');
      fetchAttendance();
    } catch (err) {
      setFormError(getErrorMessage(err, 'Gagal submit absensi. Coba lagi beberapa saat lagi.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckOut = async () => {
    if (!checkOutPhoto) {
      setFormError('Upload foto terlebih dahulu untuk absen pulang.');
      return;
    }
    setCheckOutLoading(true);
    setFormError('');
    setFormSuccess('');
    try {
      const formData = new FormData();
      formData.append('photo', checkOutPhoto);
      await attendanceApi.checkOut(formData);
      setCheckOutPhoto(null);
      setCheckOutPhotoPreview(null);
      setFormSuccess('Absen pulang berhasil disimpan.');
      fetchAttendance();
    } catch (err) {
      setFormError(getErrorMessage(err, 'Gagal check out. Coba lagi beberapa saat lagi.'));
    } finally {
      setCheckOutLoading(false);
    }
  };

  const handleCheckOutPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError('');
    if (!file.type.match(/image\/(jpg|jpeg|png)$/)) {
      setFormError('Hanya file gambar JPG atau PNG yang diperbolehkan.');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError('Ukuran file maksimal 5MB.');
      e.target.value = '';
      return;
    }
    setCheckOutPhoto(file);
    const reader = new FileReader();
    reader.onload = () => setCheckOutPhotoPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const clearCheckOutPhoto = () => {
    setCheckOutPhoto(null);
    setCheckOutPhotoPreview(null);
    if (checkOutFileRef.current) checkOutFileRef.current.value = '';
  };

  const clockHours = currentTime.getHours().toString().padStart(2, '0');
  const clockMinutes = currentTime.getMinutes().toString().padStart(2, '0');
  const clockSeconds = currentTime.getSeconds().toString().padStart(2, '0');

  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  const presentCount = attendance.filter((a) => a.status === 'PRESENT').length;
  const lateCount = attendance.filter((a) => a.status === 'LATE').length;

  const historyEmptyState = (
    <EmptyState
      icon="event_busy"
      title="Belum ada data absensi"
      description="Upload foto di form absensi untuk mulai mencatat kehadiran."
    />
  );

  const historyErrorState = (
    <EmptyState
      icon="cloud_off"
      title="Riwayat absensi gagal dimuat"
      description={historyError}
      action={{ label: 'Coba lagi', onClick: fetchAttendance }}
    />
  );

  return (
    <div className="space-y-6 sm:space-y-8">
      <section className="gradient-mesh relative overflow-hidden rounded-2xl p-5 text-white shadow-floating sm:rounded-3xl sm:p-8">
        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md sm:mb-4">
              <AppIcon name="photo_camera" className="h-4 w-4" />
              Form Absensi
            </div>
            <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Absensi WFH</h1>
            <p className="mt-2 font-medium text-white/85">Submit kehadiran harian dengan foto bukti kehadiran</p>
          </div>
          <div className="text-left md:text-right">
            <div className="font-mono text-4xl font-bold tracking-normal sm:text-5xl">
              {clockHours}:{clockMinutes}<span className="text-2xl text-white/70">:{clockSeconds}</span>
            </div>
            <p className="mt-1 font-medium text-white/85">
              {currentTime.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
        <div className="lg:col-span-2">
          {todayAttendance?.checkOut ? (
            <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white shadow-soft">
              <div className="flex items-center gap-3 border-b border-emerald-100 bg-emerald-50 px-5 py-4 sm:px-6 sm:py-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100">
                  <AppIcon name="check_circle" className="h-5 w-5 text-emerald-600" />
                </div>
                <h2 className="text-lg font-bold text-emerald-800">Absensi Hari Ini Selesai</h2>
              </div>
              <div className="p-5 sm:p-8">
                {formSuccess && <AlertBanner variant="success" title="Berhasil" message={formSuccess} onDismiss={() => setFormSuccess('')} autoDismissMs={5000} />}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-emerald-100 bg-white p-4 text-center">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">Jam Masuk</p>
                    <p className="font-mono text-2xl font-bold text-brand-600">{formatTime(todayAttendance.checkIn)}</p>
                  </div>
                  <div className="rounded-xl border border-emerald-100 bg-white p-4 text-center">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">Jam Pulang</p>
                    <p className="font-mono text-2xl font-bold text-emerald-600">{formatTime(todayAttendance.checkOut)}</p>
                  </div>
                  <div className="rounded-xl border border-emerald-100 bg-white p-4 text-center">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">Durasi Kerja</p>
                    <p className="text-2xl font-bold text-slate-800">{getDuration(todayAttendance)}</p>
                  </div>
                </div>
                <p className="mt-4 text-center text-sm text-slate-600">Anda sudah menyelesaikan absensi hari ini. Terima kasih!</p>
              </div>
            </div>
          ) : todayAttendance ? (
            <div className="overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white shadow-soft">
              <div className="flex items-center gap-3 border-b border-amber-100 bg-amber-50 px-5 py-4 sm:px-6 sm:py-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100">
                  <AppIcon name="schedule" className="h-5 w-5 text-amber-600" />
                </div>
                <h2 className="text-lg font-bold text-amber-800">Anda Sudah Absen Masuk</h2>
              </div>
              <div className="p-5 sm:p-8">
                {formError && <AlertBanner variant="error" title="Gagal" message={formError} onDismiss={() => setFormError('')} />}
                {formSuccess && <AlertBanner variant="success" title="Berhasil" message={formSuccess} onDismiss={() => setFormSuccess('')} autoDismissMs={5000} />}
                <div className="flex flex-col gap-5">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-primary/10">
                      <AppIcon name="login" className="h-7 w-7 text-brand-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-600">Absen masuk tercatat pukul</p>
                      <p className="font-mono text-2xl font-bold text-brand-600">{formatTime(todayAttendance.checkIn)}</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-surface-50 p-4">
                    <p className="mb-3 text-sm font-semibold text-slate-700">Foto Bukti Absen Pulang <span className="text-rose-600">*</span></p>
                    <input
                      type="file"
                      ref={checkOutFileRef}
                      onChange={handleCheckOutPhotoChange}
                      accept="image/jpeg,image/png,image/jpg"
                      className="hidden"
                    />
                    {checkOutPhotoPreview ? (
                      <div className="group relative">
                        <img
                          src={checkOutPhotoPreview}
                          alt="Preview foto absen pulang"
                          className="aspect-video w-full rounded-xl border-2 border-amber-300 object-cover"
                        />
                        <button
                          type="button"
                          onClick={clearCheckOutPhoto}
                          className="absolute right-2 top-2 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100"
                        >
                          Hapus
                        </button>
                      </div>
                    ) : checkOutCameraMode ? (
                      <CameraCapture
                        onCapture={(file) => {
                          setCheckOutPhoto(file);
                          const reader = new FileReader();
                          reader.onload = () => setCheckOutPhotoPreview(reader.result as string);
                          reader.readAsDataURL(file);
                          setCheckOutCameraMode(false);
                        }}
                        onCancel={() => setCheckOutCameraMode(false)}
                      />
                    ) : (
                      <div className="space-y-3">
                        <button
                          type="button"
                          onClick={() => checkOutFileRef.current?.click()}
                          className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-slate-300 py-6 transition-colors hover:border-amber-400 hover:bg-amber-50"
                        >
                          <AppIcon name="upload_file" className="h-8 w-8 text-slate-400" />
                          <span className="text-sm font-medium text-slate-500">Upload dari file</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setCheckOutCameraMode(true)}
                          className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700 transition-colors hover:bg-amber-100"
                        >
                          <AppIcon name="photo_camera" className="h-4 w-4" />
                          Ambil Foto dari Kamera
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleCheckOut}
                    disabled={checkOutLoading || !checkOutPhoto}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-8 py-4 font-semibold text-white shadow-lg transition-all hover:shadow-xl active:scale-[0.98] disabled:opacity-50 sm:w-auto sm:self-center"
                  >
                    {checkOutLoading ? (
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    ) : (
                      <>
                        <AppIcon name="logout" className="h-5 w-5" />
                        Absen Pulang
                      </>
                    )}
                  </button>
                  {!checkOutPhoto && <p className="text-center text-xs font-medium text-rose-600">Upload foto terlebih dahulu untuk mengaktifkan tombol</p>}
                </div>
                <p className="mt-4 text-center text-sm text-slate-600">Jangan lupa absen pulang sebelum akhir jam kerja!</p>
              </div>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft">
              <div className="flex items-center gap-3 border-b border-slate-100 bg-surface-50 px-5 py-4 sm:px-6 sm:py-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-primary/10">
                  <AppIcon name="edit_note" className="h-5 w-5 text-brand-600" />
                </div>
                <h2 className="text-lg font-bold text-slate-800">Form Absen Masuk</h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-8">
                {formError && <AlertBanner variant="error" title="Absensi belum terkirim" message={formError} onDismiss={() => setFormError('')} />}
                {formSuccess && <AlertBanner variant="success" title="Berhasil" message={formSuccess} onDismiss={() => setFormSuccess('')} autoDismissMs={5000} />}

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
                  <div>
                    <label className="mb-3 block text-sm font-semibold text-slate-700">
                      Foto Bukti WFH <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handlePhotoChange}
                      accept="image/jpeg,image/png,image/jpg"
                      className="hidden"
                    />
                    {photoPreview ? (
                      <div className="group relative">
                        <img
                          src={photoPreview}
                          alt="Preview foto absensi"
                          className="aspect-square w-full rounded-2xl border-2 border-brand-primary/30 object-cover shadow-lg"
                        />
                        <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/40 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                          <button
                            type="button"
                            onClick={clearPhoto}
                            className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-medium text-rose-700 shadow-lg transition-colors hover:bg-rose-50"
                          >
                            <AppIcon name="delete" className="h-4 w-4" />
                            Hapus Foto
                          </button>
                        </div>
                        <div className="absolute left-3 top-3 flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white">
                          <AppIcon name="check_circle" className="h-3 w-3" />
                          Foto siap
                        </div>
                      </div>
                    ) : cameraMode ? (
                      <CameraCapture
                        onCapture={(file) => {
                          setPhoto(file);
                          const reader = new FileReader();
                          reader.onload = () => setPhotoPreview(reader.result as string);
                          reader.readAsDataURL(file);
                          setCameraMode(false);
                        }}
                        onCancel={() => setCameraMode(false)}
                      />
                    ) : (
                      <div className="space-y-3">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          aria-label="Upload foto bukti WFH"
                          className="group flex aspect-square w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-300 transition-all hover:border-brand-600 hover:bg-brand-primary/5"
                        >
                          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 transition-colors group-hover:bg-brand-primary/10">
                            <AppIcon name="upload_file" className="h-8 w-8 text-slate-500 transition-colors group-hover:text-brand-600" />
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-semibold text-slate-600 transition-colors group-hover:text-brand-600">Upload dari file</p>
                            <p className="mt-1 text-xs text-slate-600">JPG / PNG, maksimal 5MB</p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => setCameraMode(true)}
                          className="flex w-full items-center justify-center gap-2 rounded-xl border border-brand-200 bg-brand-primary/5 px-4 py-3 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-primary/10"
                        >
                          <AppIcon name="photo_camera" className="h-4 w-4" />
                          Ambil Foto dari Kamera
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col justify-between">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="attendance-notes">Catatan</label>
                      <textarea
                        id="attendance-notes"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full resize-none rounded-xl border border-slate-200 bg-surface-50 px-4 py-3 text-slate-800 outline-none transition-all placeholder:text-slate-500 focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
                        rows={4}
                        maxLength={500}
                        placeholder="Contoh: Bekerja dari rumah..."
                      />
                      <p className="mt-1.5 text-xs text-slate-600">Opsional - tambahkan catatan aktivitas Anda hari ini</p>
                    </div>

                    <div className="mt-6 space-y-3">
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <AppIcon name="info" className="h-4 w-4" />
                        Pastikan foto menampilkan bukti Anda bekerja dari rumah
                      </div>
                      <button
                        type="submit"
                        disabled={submitting || !photo}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary py-3.5 font-semibold text-white shadow-floating transition-all duration-300 hover:shadow-lg active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {submitting ? (
                          <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        ) : (
                          <>
                            <AppIcon name="login" className="h-5 w-5" />
                            Absen Masuk
                          </>
                        )}
                      </button>
                      {!photo && <p className="text-center text-xs font-medium text-rose-600">Upload foto terlebih dahulu untuk mengaktifkan tombol</p>}
                    </div>
                  </div>
                </div>
              </form>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6 lg:col-span-1">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft sm:p-6">
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-600">Statistik Bulan Ini</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100">
                    <AppIcon name="check_circle" className="h-4 w-4 text-emerald-700" />
                  </div>
                  <span className="text-sm font-medium text-slate-700">Hadir</span>
                </div>
                <span className="text-lg font-bold text-emerald-700">{presentCount}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-amber-100 bg-amber-50 p-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100">
                    <AppIcon name="schedule" className="h-4 w-4 text-amber-700" />
                  </div>
                  <span className="text-sm font-medium text-slate-700">Terlambat</span>
                </div>
                <span className="text-lg font-bold text-amber-700">{lateCount}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100">
                    <AppIcon name="event_note" className="h-4 w-4 text-slate-600" />
                  </div>
                  <span className="text-sm font-medium text-slate-700">Total Hari</span>
                </div>
                <span className="text-lg font-bold text-slate-700">{attendance.length}</span>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-brand-dark p-5 text-white shadow-floating sm:p-6">
            <div className="relative z-10">
              <AppIcon name="tips_and_updates" className="mb-3 h-8 w-8 text-brand-secondary" />
              <h3 className="mb-2 text-lg font-bold">Tips Absensi</h3>
              <p className="text-sm leading-6 text-white/80">
                Pastikan foto yang diupload jelas dan menunjukkan Anda sedang bekerja. Absen masuk sebelum jam 09:00 agar tidak tercatat terlambat.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 bg-surface-50 px-5 py-4 sm:flex-row sm:items-center sm:px-6 sm:py-5">
          <h2 className="text-lg font-bold text-slate-800">Riwayat Absensi</h2>
          <div className="flex gap-2">
            <label>
              <span className="sr-only">Pilih bulan</span>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
              >
                {months.map((m) => (
                  <option key={m} value={m}>
                    {new Date(2000, m - 1).toLocaleDateString('id-ID', { month: 'long' })}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="sr-only">Pilih tahun</span>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20"
              >
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </label>
            {attendance.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const monthName = new Date(2000, selectedMonth - 1).toLocaleDateString('id-ID', { month: 'long' });
                  exportAttendanceCsv(attendance, `absensi-${monthName}-${selectedYear}.csv`);
                }}
                className="flex items-center gap-1.5 rounded-xl bg-brand-dark px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-600"
              >
                <AppIcon name="download" className="h-4 w-4" />
                Export
              </button>
            )}
          </div>
        </div>

        {historyError && !loading && (
          <div className="p-4">
            <AlertBanner variant="error" title="Riwayat gagal dimuat" message={historyError} action={{ label: 'Coba lagi', onClick: fetchAttendance }} />
          </div>
        )}

        {loading ? (
          <LoadingSpinner />
        ) : historyError ? (
          historyErrorState
        ) : (
          <ResponsiveDataView
            items={attendance}
            getKey={(item) => item.id}
            emptyState={historyEmptyState}
            headers={
              <tr className="border-b border-slate-100 bg-surface-50 text-xs font-bold uppercase tracking-wider text-slate-600">
                <th className="px-6 py-4">Tanggal</th>
                <th className="px-6 py-4">Jam Masuk</th>
                <th className="px-6 py-4">Jam Pulang</th>
                <th className="px-6 py-4">Durasi</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Foto Masuk</th>
                <th className="px-6 py-4">Foto Pulang</th>
                <th className="px-6 py-4">Catatan</th>
              </tr>
            }
            renderTableRow={(a) => {
              const isToday = todayAttendance?.id === a.id;
              return (
                <tr key={a.id} className={`transition-colors ${isToday ? 'bg-brand-primary/5 hover:bg-brand-primary/10' : 'hover:bg-slate-50'}`}>
                  <td className="px-6 py-4 font-medium">
                    <div className="flex items-center gap-2">
                      {formatDate(a.date)}
                      {isToday && (
                        <span className="inline-flex rounded-full border border-brand-200 bg-brand-100 px-2 py-0.5 text-[10px] font-bold uppercase text-brand-700">Hari Ini</span>
                      )}
                    </div>
                  </td>
                  <td className={`px-6 py-4 font-mono font-medium ${a.status === 'LATE' ? 'text-rose-700' : 'text-brand-600'}`}>{formatTime(a.checkIn)}</td>
                  <td className="px-6 py-4 font-mono">{formatTime(a.checkOut)}</td>
                  <td className="px-6 py-4 text-slate-600">{getDuration(a)}</td>
                  <td className="px-6 py-4">{getStatusBadge(a.status)}</td>
                  <td className="px-6 py-4">
                    {a.photoUrl ? (
                      <button type="button" onClick={() => setPhotoModal(a)} aria-label={`Lihat foto masuk tanggal ${formatDate(a.date)}`}>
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
                      <button type="button" onClick={() => setPhotoModal(a)} aria-label={`Lihat foto pulang tanggal ${formatDate(a.date)}`}>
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
                </tr>
              );
            }}
            renderMobileCard={(a) => {
              const isToday = todayAttendance?.id === a.id;
              return (
                <article className={`space-y-4 ${isToday ? 'rounded-xl border border-brand-200 bg-brand-primary/5 p-4 -mx-1' : ''}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-slate-900">{formatDate(a.date)}</h3>
                        {isToday && (
                          <span className="inline-flex rounded-full border border-brand-200 bg-brand-100 px-2 py-0.5 text-[10px] font-bold uppercase text-brand-700">Hari Ini</span>
                        )}
                      </div>
                      <p className="text-sm text-slate-600">Durasi: {getDuration(a)}</p>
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
                </article>
              );
            }}
          />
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
                alt={`Foto masuk tanggal ${formatDate(photoModal.date)}`}
                className="w-full rounded-xl"
                fallbackClassName="h-60 w-full rounded-xl"
              />
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold text-slate-700">Foto Pulang</p>
              <AuthenticatedImage
                attendanceId={photoModal.id}
                photoType="check-out"
                alt={`Foto pulang tanggal ${formatDate(photoModal.date)}`}
                className="w-full rounded-xl"
                fallbackClassName="h-60 w-full rounded-xl"
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
