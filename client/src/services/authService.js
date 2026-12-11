import { apiClient } from './apiClient';

export const authService = {
  async getCurrentUser() {
    const { data } = await apiClient.get('/auth/me');
    return data.user;
  },

  async login({ email, password }) {
    const { data } = await apiClient.post('/auth/login', { email, password });
    return data.user;
  },

  async register({ name, email, password }) {
    const { data } = await apiClient.post('/auth/register', {
      name,
      email,
      password,
    });
    return data.user;
  },

  async logout() {
    await apiClient.post('/auth/logout');
  },
};
