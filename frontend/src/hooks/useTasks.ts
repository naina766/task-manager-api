import { useState, useEffect, useCallback } from 'react';
import type { Task, TaskStats, CreateTaskInput, UpdateTaskInput } from '../types/task';
import { taskApi } from '../services/taskApi';
import type { ToastMessage } from '../components/common/Toast';

export const useTasks = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<TaskStats | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(10);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMutating, setIsMutating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((type: 'success' | 'error', text: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, text }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const data = await taskApi.getStats();
      setStats(data);
    } catch {
      setStats(null);
    }
  }, []);

  const fetchTasks = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await taskApi.getTasks({
        status: statusFilter,
        page,
        limit,
      });
      setTasks(data);
      await fetchStats();
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || 'Failed to fetch tasks';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, page, limit, fetchStats]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const filteredTasks = tasks.filter((task) => {
    if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
      return false;
    }
    if (searchTerm.trim() !== '') {
      const query = searchTerm.toLowerCase();
      const matchTitle = task.title.toLowerCase().includes(query);
      const matchDesc = task.description.toLowerCase().includes(query);
      const matchAssignee = task.assignee?.toLowerCase().includes(query) ?? false;
      return matchTitle || matchDesc || matchAssignee;
    }
    return true;
  });

  const handleCreateTask = async (data: CreateTaskInput) => {
    setIsMutating(true);
    try {
      await taskApi.createTask(data);
      addToast('success', 'Task created successfully');
      await fetchTasks();
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || 'Failed to create task';
      addToast('error', msg);
    } finally {
      setIsMutating(false);
    }
  };

  const handleUpdateTask = async (id: string, data: UpdateTaskInput) => {
    setIsMutating(true);
    try {
      await taskApi.updateTask(id, data);
      addToast('success', 'Task updated successfully');
      await fetchTasks();
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || 'Failed to update task';
      addToast('error', msg);
    } finally {
      setIsMutating(false);
    }
  };

  const handleDeleteTask = async (id: string) => {
    setIsMutating(true);
    try {
      await taskApi.deleteTask(id);
      addToast('success', 'Task deleted successfully');
      await fetchTasks();
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || 'Failed to delete task';
      addToast('error', msg);
    } finally {
      setIsMutating(false);
    }
  };

  const handleCompleteTask = async (id: string) => {
    setIsMutating(true);
    try {
      await taskApi.completeTask(id);
      addToast('success', 'Task marked as completed');
      await fetchTasks();
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || 'Failed to complete task';
      addToast('error', msg);
    } finally {
      setIsMutating(false);
    }
  };

  const handleAssignTask = async (id: string, assignee: string) => {
    setIsMutating(true);
    try {
      await taskApi.assignTask(id, assignee);
      addToast('success', `Task assigned to ${assignee}`);
      await fetchTasks();
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || 'Failed to assign task';
      addToast('error', msg);
    } finally {
      setIsMutating(false);
    }
  };

  return {
    tasks: filteredTasks,
    rawTasks: tasks,
    stats,
    statusFilter,
    setStatusFilter: (s: string) => {
      setStatusFilter(s);
      setPage(1);
    },
    priorityFilter,
    setPriorityFilter,
    searchTerm,
    setSearchTerm,
    page,
    setPage,
    limit,
    isLoading,
    isMutating,
    error,
    toasts,
    dismissToast,
    refreshTasks: fetchTasks,
    createTask: handleCreateTask,
    updateTask: handleUpdateTask,
    deleteTask: handleDeleteTask,
    completeTask: handleCompleteTask,
    assignTask: handleAssignTask,
  };
};
