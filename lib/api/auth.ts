import api from '../axios';
import { User } from '@/types/auth';

export const authApi = {
  login: async (email: string, password: string) => {
    const response = await api.post('/api/token/', {
      email,
      password,
    });

    return response.data;
  },

  refreshToken: async (refresh: string) => {
    const response = await api.post('/api/token/refresh/', { refresh });
    return response.data;
  },

  logout: async (refresh: string) => {
    await api.post('/api/auth/logout/', { refresh });
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await api.get('/api/auth/me/');
    return response.data;
  },

  forgotPassword: async (email: string) => {
    const response = await api.post('/api/auth/forgot-password/', { email });
    return response.data;
  },

  resetPassword: async (uidb64: string, token: string, newPassword: string, confirmPassword: string) => {
    const response = await api.post(`/api/auth/reset-password/${uidb64}/${token}/`, {
      new_password: newPassword,
      confirm_password: confirmPassword,
    });
    return response.data;
  },

  changePassword: async (oldPassword: string, newPassword: string, confirmPassword: string) => {
    const response = await api.post('/api/auth/change-password/', {
      old_password: oldPassword,
      new_password: newPassword,
      confirm_password: confirmPassword,
    });
    return response.data;
  },
};
