import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import AttendancePage from './AttendancePage';

vi.mock('../../api/attendance.api', () => ({
  attendanceApi: {
    getMy: vi.fn().mockResolvedValue({ data: [] }),
    checkIn: vi.fn(),
    checkOut: vi.fn(),
    getAll: vi.fn(),
    getTodaySummary: vi.fn(),
  },
}));

describe('AttendancePage', () => {
  it('rejects non-image attendance uploads before submit', async () => {
    const { container } = render(<AttendancePage />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;

    fireEvent.change(input, {
      target: {
        files: [new File(['not an image'], 'notes.txt', { type: 'text/plain' })],
      },
    });

    expect(
      await screen.findByText('Hanya file gambar JPG atau PNG yang diperbolehkan.'),
    ).toBeInTheDocument();
  });
});
