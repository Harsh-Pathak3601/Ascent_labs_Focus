import { apiClient } from './apiClient';

export const taskService = {
  async getTasks() {
    const { data } = await apiClient.get('/tasks');
    return data;
  },

  async createTask(payload) {
    const { data } = await apiClient.post('/tasks', payload);
    return data;
  },

  async updateTask(taskId, updates) {
    const { data } = await apiClient.put(`/tasks/${taskId}`, updates);
    return data;
  },

  async toggleTaskComplete(taskId) {
    const { data } = await apiClient.patch(`/tasks/${taskId}/complete`);
    return data;
  },

  async deleteTask(taskId) {
    const { data } = await apiClient.delete(`/tasks/${taskId}`);
    return data;
  },
};
