import type { Attendance } from '../types/attendance';

export function getStatusBadge(status: string) {
  switch (status) {
    case 'PRESENT':
      return <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">Hadir</span>;
    case 'LATE':
      return <span className="inline-flex rounded-full border border-amber-200 bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">Terlambat</span>;
    case 'ABSENT':
      return <span className="inline-flex rounded-full border border-rose-200 bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-700">Absen</span>;
    case 'LEAVE':
      return <span className="inline-flex rounded-full border border-blue-200 bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700">Izin</span>;
    case 'SICK':
      return <span className="inline-flex rounded-full border border-purple-200 bg-purple-100 px-2.5 py-1 text-xs font-semibold text-purple-700">Sakit</span>;
    default:
      return <span className="inline-flex rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">Tidak diketahui</span>;
  }
}

export function formatTime(dateStr: string | null | undefined) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

export function formatTimePlaceholder(dateStr: string | null | undefined) {
  if (!dateStr) return '--:--';
  return new Date(dateStr).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

export function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDay(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('id-ID', { weekday: 'long' });
}

export function getDuration(a: Attendance) {
  if (!a.checkIn || !a.checkOut) return '-';
  const diff = new Date(a.checkOut).getTime() - new Date(a.checkIn).getTime();
  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  return `${hours}j ${minutes}m`;
}
