import { apiClient } from './apiClient';

export const analyticsService = {
  async getAnalytics() {
    const tzOffset = new Date().getTimezoneOffset();
    const [summaryRes, weeklyRes, subjectsRes] = await Promise.all([
      apiClient.get(`/analytics/summary?tzOffset=${tzOffset}`),
      apiClient.get(`/analytics/weekly?tzOffset=${tzOffset}`),
      apiClient.get('/analytics/subjects'),
    ]);

    return {
      ...summaryRes.data,
      weeklyChart: weeklyRes.data,
      subjectBreakdown: subjectsRes.data,
    };
  },
};
