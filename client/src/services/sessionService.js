import { apiClient } from './apiClient';

export const sessionService = {
  async getSessions() {
    const { data } = await apiClient.get('/sessions');
    return data;
  },

  async getTodaySessions() {
    const tzOffset = new Date().getTimezoneOffset();
    const { data } = await apiClient.get(`/sessions/today?tzOffset=${tzOffset}`);
    return data;
  },

  async createSession({
    mode,
    subjectId,
    durationMinutes,
    startedAt,
    completedAt,
    clientSessionKey,
  }) {
    const { data } = await apiClient.post('/sessions', {
      sessionType: mode,
      subjectId: subjectId || '',
      duration: durationMinutes,
      startedAt,
      completedAt: completedAt || new Date().toISOString(),
      completed: true,
      clientSessionKey,
    });
    return data;
  },
};
