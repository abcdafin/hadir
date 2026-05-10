import { useState, useEffect } from 'react';
import { settingsApi } from '../../api/settings.api';
import AlertBanner from '../../components/common/AlertBanner';
import AppIcon from '../../components/common/AppIcon';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function SettingsPage() {
  const [lateHour, setLateHour] = useState('9');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    settingsApi
      .getAll()
      .then((res) => {
        const data = res.data || res;
        if (data.LATE_CHECK_IN_HOUR) setLateHour(data.LATE_CHECK_IN_HOUR);
      })
      .catch(() => setError('Gagal memuat pengaturan.'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await settingsApi.update('LATE_CHECK_IN_HOUR', lateHour);
      setSuccess('Pengaturan berhasil disimpan.');
    } catch {
      setError('Gagal menyimpan pengaturan.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 sm:space-y-8">
      <section className="gradient-mesh relative overflow-hidden rounded-2xl p-5 text-white shadow-floating sm:rounded-3xl sm:p-8">
        <div className="relative z-10">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md sm:mb-4">
            <AppIcon name="settings" className="h-4 w-4" />
            Konfigurasi
          </div>
          <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Pengaturan Sistem</h1>
          <p className="mt-2 font-medium text-white/85">Kelola konfigurasi aplikasi absensi</p>
        </div>
      </section>

      {error && <AlertBanner variant="error" title="Error" message={error} onDismiss={() => setError('')} />}
      {success && <AlertBanner variant="success" title="Berhasil" message={success} onDismiss={() => setSuccess('')} autoDismissMs={5000} />}

      <form onSubmit={handleSave} className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft">
        <div className="flex items-center gap-3 border-b border-slate-100 bg-surface-50 px-5 py-4 sm:px-6 sm:py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-primary/10">
            <AppIcon name="schedule" className="h-5 w-5 text-brand-600" />
          </div>
          <h2 className="text-lg font-bold text-slate-800">Aturan Absensi</h2>
        </div>

        <div className="space-y-5 p-5 sm:p-8">
          <div className="max-w-md">
            <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="late-hour">
              Batas Jam Terlambat
            </label>
            <div className="flex items-center gap-3">
              <select
                id="late-hour"
                value={lateHour}
                onChange={(e) => setLateHour(e.target.value)}
                className="rounded-xl border border-slate-200 bg-surface-50 px-4 py-3 text-slate-800 outline-none transition-all focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
              >
                {Array.from({ length: 13 }, (_, i) => i + 6).map((h) => (
                  <option key={h} value={h}>
                    {h.toString().padStart(2, '0')}:00
                  </option>
                ))}
              </select>
              <p className="text-sm text-slate-600">
                Absen masuk setelah jam ini akan dicatat sebagai <span className="font-semibold text-amber-700">Terlambat</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700">
            <AppIcon name="info" className="h-4 w-4 flex-shrink-0" />
            Perubahan pengaturan akan berlaku untuk absensi baru. Data absensi yang sudah tercatat tidak akan terpengaruh.
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-xl bg-brand-dark px-6 py-3 font-semibold text-white transition-colors hover:bg-brand-600 disabled:opacity-50"
            >
              {saving ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : (
                <>
                  <AppIcon name="save" className="h-5 w-5" />
                  Simpan Pengaturan
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
