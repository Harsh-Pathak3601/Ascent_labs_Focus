import { apiClient } from './apiClient';

export const subjectService = {
  async getSubjects() {
    const { data } = await apiClient.get('/subjects');
    return data;
  },

  async createSubject({ name, code = '' }) {
    const { data } = await apiClient.post('/subjects', { name, code });
    return data;
  },

  async updateSubject(subjectId, updates) {
    const { data } = await apiClient.put(`/subjects/${subjectId}`, updates);
    return data;
  },

  async deleteSubject(subjectId) {
    const { data } = await apiClient.delete(`/subjects/${subjectId}`);
    return data;
  },
};
