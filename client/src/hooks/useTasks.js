import { useCallback, useEffect, useState } from 'react';
import { taskService } from '../services/taskService';
import { useAuth } from './useAuth';

export function useTasks() {
  const { user, loading: authLoading } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTasks = useCallback(async () => {
    if (!user) {
      setTasks([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await taskService.getTasks();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) {
      fetchTasks();
    }
  }, [authLoading, fetchTasks]);

  const addTask = useCallback(async (payload) => {
    const created = await taskService.createTask(payload);
    setTasks((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateTask = useCallback(async (taskId, updates) => {
    const updated = await taskService.updateTask(taskId, updates);
    setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    return updated;
  }, []);

  const toggleTaskComplete = useCallback(async (task) => {
    const updated = await taskService.toggleTaskComplete(task.id);
    setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
    return updated;
  }, []);

  const deleteTask = useCallback(async (taskId) => {
    await taskService.deleteTask(taskId);
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  }, []);

  return {
    tasks,
    loading,
    error,
    addTask,
    updateTask,
    toggleTaskComplete,
    deleteTask,
    refetch: fetchTasks,
  };
}
