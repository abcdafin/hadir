import { useAuthStore } from '../store/authStore';
import { authApi } from '../api/auth.api';
import type { LoginRequest } from '../types/auth.types';

export const useAuth = () => {
  const { user, isAuthenticated, setAuth, logout, hydrate } = useAuthStore();

  const login = async (data: LoginRequest) => {
    const response = await authApi.login(data.email, data.password);
    const { access_token, user: userData } = response.data;
    setAuth(userData, access_token);
    return userData;
  };

  const getProfile = async () => {
    const response = await authApi.getProfile();
    return response.data;
  };

  return { user, isAuthenticated, login, logout, getProfile, hydrate };
};
