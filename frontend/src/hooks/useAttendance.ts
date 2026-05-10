import { useState, useCallback } from 'react';
import { attendanceApi } from '../api/attendance.api';
import type { TodaySummary } from '../types/attendance.types';
import { getErrorMessage } from '../utils/errorMessage';

export const useAttendance = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkIn = useCallback(async (photo: File, notes?: string) => {
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append('photo', photo);
      if (notes) formData.append('notes', notes);
      const response = await attendanceApi.checkIn(formData);
      return response.data;
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to check in'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const checkOut = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await attendanceApi.checkOut();
      return response.data;
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to check out'));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getMyAttendance = useCallback(async (month?: number, year?: number) => {
    setLoading(true);
    try {
      const response = await attendanceApi.getMy({ month, year });
      return response.data;
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to fetch attendance'));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const getAllAttendance = useCallback(async (params?: { date?: string; department?: string; status?: string }) => {
    setLoading(true);
    try {
      const response = await attendanceApi.getAll(params);
      return response.data;
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to fetch attendance'));
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const getTodaySummary = useCallback(async (): Promise<TodaySummary | null> => {
    setLoading(true);
    try {
      const response = await attendanceApi.getTodaySummary();
      return response.data;
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to fetch summary'));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    checkIn,
    checkOut,
    getMyAttendance,
    getAllAttendance,
    getTodaySummary,
  };
};
