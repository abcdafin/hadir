import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { authApi } from '../../api/auth.api';
import AlertBanner from '../../components/common/AlertBanner';
import AppIcon from '../../components/common/AppIcon';

export default function ProfilePage() {
  const { user, setAuth, token } = useAuthStore();
  const [phone, setPhone] = useState(user?.employee?.phone || '');
  const [address, setAddress] = useState(user?.employee?.address || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const response = await authApi.updateProfile({ phone, address });
      const updatedUser = response.data;
      if (token) setAuth(updatedUser, token);
      setSuccess('Profil berhasil diperbarui.');
    } catch (err) {
      setError('Gagal memperbarui profil. Coba lagi beberapa saat lagi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <section className="gradient-mesh relative overflow-hidden rounded-2xl p-5 text-white shadow-floating sm:rounded-3xl sm:p-8">
        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md sm:mb-4">
              <AppIcon name="person" className="h-4 w-4" />
              Profil
            </div>
            <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Profil Saya</h1>
            <p className="mt-2 font-medium text-white/85">Kelola informasi pribadi Anda</p>
          </div>
        </div>
      </section>

      {error && <AlertBanner variant="error" title="Gagal" message={error} onDismiss={() => setError('')} />}
      {success && <AlertBanner variant="success" title="Berhasil" message={success} onDismiss={() => setSuccess('')} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft sm:p-6">
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-slate-600">Informasi Akun</h3>
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-slate-500">Nama Lengkap</p>
              <p className="font-medium text-slate-800">{user?.employee?.fullName}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">NIP</p>
              <p className="font-mono text-slate-800">{user?.employee?.nip}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Email</p>
              <p className="text-slate-800">{user?.email}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Departemen</p>
              <p className="text-slate-800">{user?.employee?.department}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Posisi</p>
              <p className="text-slate-800">{user?.employee?.position}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-soft lg:col-span-2">
          <div className="flex items-center gap-3 border-b border-slate-100 bg-surface-50 px-5 py-4 sm:px-6 sm:py-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-primary/10">
              <AppIcon name="edit" className="h-5 w-5 text-brand-600" />
            </div>
            <h2 className="text-lg font-bold text-slate-800">Edit Profil</h2>
          </div>
          <div className="space-y-5 p-5 sm:p-8">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="phone">No. HP</label>
              <div className="relative max-w-md">
                <AppIcon name="phone" className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-600" />
                <input
                  id="phone"
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-surface-50 py-3 pl-10 pr-4 text-slate-800 outline-none transition-all placeholder:text-slate-500 focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
                  placeholder="08123456789"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="address">Alamat</label>
              <textarea
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={4}
                className="w-full resize-none rounded-xl border border-slate-200 bg-surface-50 px-4 py-3 text-slate-800 outline-none transition-all placeholder:text-slate-500 focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20"
                placeholder="Alamat lengkap"
              />
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700">
              <AppIcon name="info" className="h-4 w-4 flex-shrink-0" />
              Nama, NIP, email, departemen, dan posisi hanya bisa diubah oleh administrator.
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
                    Simpan Perubahan
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
