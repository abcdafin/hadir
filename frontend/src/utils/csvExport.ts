import type { Attendance } from '../types/attendance.types';

function formatTimeForCsv(dateStr: string | null | undefined) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDateForCsv(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function getStatusLabel(status: string) {
  switch (status) {
    case 'PRESENT':
      return 'Hadir';
    case 'LATE':
      return 'Terlambat';
    case 'ABSENT':
      return 'Absen';
    default:
      return status;
  }
}

function getDuration(a: Attendance) {
  if (!a.checkIn || !a.checkOut) return '';
  const diff =
    new Date(a.checkOut).getTime() - new Date(a.checkIn).getTime();
  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  return `${hours}j ${minutes}m`;
}

function escapeCsvField(value: string) {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function exportAttendanceCsv(
  data: Attendance[],
  filename: string,
  includeEmployee = false,
) {
  const headers = [
    ...(includeEmployee ? ['Nama', 'NIP', 'Departemen'] : []),
    'Tanggal',
    'Jam Masuk',
    'Jam Pulang',
    'Durasi',
    'Status',
    'Catatan',
  ];

  const rows = data.map((a) => {
    const cells = [
      ...(includeEmployee
        ? [
            escapeCsvField(a.employee?.fullName || '-'),
            escapeCsvField(a.employee?.nip || '-'),
            escapeCsvField(a.employee?.department || '-'),
          ]
        : []),
      escapeCsvField(formatDateForCsv(a.date)),
      escapeCsvField(formatTimeForCsv(a.checkIn)),
      escapeCsvField(formatTimeForCsv(a.checkOut)),
      escapeCsvField(getDuration(a)),
      escapeCsvField(getStatusLabel(a.status)),
      escapeCsvField(a.notes || ''),
    ];
    return cells.join(',');
  });

  const bom = '﻿';
  const csv = bom + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
