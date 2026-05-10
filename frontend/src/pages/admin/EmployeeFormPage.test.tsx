import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import EmployeeFormPage from './EmployeeFormPage';

describe('EmployeeFormPage', () => {
  it('validates required create employee fields', async () => {
    render(
      <MemoryRouter initialEntries={['/admin/employees/new']}>
        <Routes>
          <Route path="/admin/employees/new" element={<EmployeeFormPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('button', { name: /tambah karyawan/i }));

    expect(await screen.findByText('Format email tidak valid')).toBeInTheDocument();
    expect(screen.getByText('Password minimal 6 karakter')).toBeInTheDocument();
    expect(screen.getByText('NIP wajib diisi')).toBeInTheDocument();
    expect(screen.getByText('Nama wajib diisi')).toBeInTheDocument();
  });
});
