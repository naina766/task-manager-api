import React, { useState } from 'react';
import { useTasks } from '../hooks/useTasks';
import { Navbar } from '../components/layout/Navbar';
import { StatsCards } from '../components/dashboard/StatsCards';
import { TaskStatistics } from '../components/dashboard/TaskStatistics';
import { StatusFilter } from '../components/filters/StatusFilter';
import { PriorityFilter } from '../components/filters/PriorityFilter';
import { SearchBar } from '../components/filters/SearchBar';
import { TaskTable } from '../components/tasks/TaskTable';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { AssignTaskModal } from '../components/tasks/AssignTaskModal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Loading } from '../components/common/Loading';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { ToastContainer } from '../components/common/Toast';
import type { Task } from '../types/task';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const {
    tasks,
    rawTasks,
    stats,
    statusFilter,
    setStatusFilter,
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
    refreshTasks,
    createTask,
    updateTask,
    deleteTask,
    completeTask,
    assignTask,
  } = useTasks();

  const [isTaskModalOpen, setIsTaskModalOpen] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const [isAssignModalOpen, setIsAssignModalOpen] = useState<boolean>(false);
  const [assigningTask, setAssigningTask] = useState<Task | null>(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const handleOpenCreate = () => {
    setEditingTask(null);
    setIsTaskModalOpen(true);
  };

  const handleOpenEdit = (task: Task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  const handleOpenAssign = (task: Task) => {
    setAssigningTask(task);
    setIsAssignModalOpen(true);
  };

  const handleOpenDelete = (task: Task) => {
    setDeletingTask(task);
    setIsDeleteModalOpen(true);
  };

  const handleSaveTask = async (data: any) => {
    if (editingTask) {
      await updateTask(editingTask.id, data);
    } else {
      await createTask(data);
    }
    setIsTaskModalOpen(false);
  };

  const handleSaveAssign = async (id: string, assignee: string) => {
    await assignTask(id, assignee);
    setIsAssignModalOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (deletingTask) {
      await deleteTask(deletingTask.id);
      setIsDeleteModalOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar onNewTaskClick={handleOpenCreate} onRefreshClick={refreshTasks} isRefreshing={isLoading} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header section */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Task Management Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor, assign, filter, and track all your team tasks in real-time.
          </p>
        </div>

        {/* Stats Cards */}
        <StatsCards stats={stats} totalTasks={rawTasks.length} />

        {/* Recharts Distribution */}
        <TaskStatistics stats={stats} />

        {/* Filters and Controls */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs mb-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <SearchBar value={searchTerm} onChange={setSearchTerm} />
          <div className="flex items-center gap-3">
            <StatusFilter selectedStatus={statusFilter} onStatusChange={setStatusFilter} />
            <PriorityFilter selectedPriority={priorityFilter} onPriorityChange={setPriorityFilter} />
          </div>
        </div>

        {/* Content Area */}
        {isLoading ? (
          <Loading message="Fetching tasks from server..." />
        ) : error ? (
          <ErrorState message={error} onRetry={refreshTasks} />
        ) : tasks.length === 0 ? (
          <EmptyState
            onCreateClick={handleOpenCreate}
            title={searchTerm || statusFilter !== 'all' || priorityFilter !== 'all' ? 'No matching tasks' : 'No tasks found'}
            description={
              searchTerm || statusFilter !== 'all' || priorityFilter !== 'all'
                ? 'Try adjusting your search query or filter parameters.'
                : 'Get started by creating your first task.'
            }
          />
        ) : (
          <div className="space-y-6">
            {/* Desktop Table View */}
            <div className="hidden md:block">
              <TaskTable
                tasks={tasks}
                onComplete={(task) => completeTask(task.id)}
                onAssign={handleOpenAssign}
                onEdit={handleOpenEdit}
                onDelete={handleOpenDelete}
              />
            </div>

            {/* Mobile Card List View */}
            <div className="md:hidden space-y-3">
              {tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onComplete={(task) => completeTask(task.id)}
                  onAssign={handleOpenAssign}
                  onEdit={handleOpenEdit}
                  onDelete={handleOpenDelete}
                />
              ))}
            </div>

            {/* Pagination Controls — only displayed if more than one page is available */}
            {(page > 1 || tasks.length >= limit) && (
              <div className="flex items-center justify-between bg-white px-4 py-3 border border-slate-200 rounded-xl shadow-2xs text-sm text-slate-600">
                <span>Showing Page <span className="font-semibold text-slate-900">{page}</span></span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-3 py-1.5 border border-slate-300 rounded-lg font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </button>
                  <button
                    onClick={() => setPage((p) => p + 1)}
                    disabled={tasks.length < limit}
                    className="px-3 py-1.5 border border-slate-300 rounded-lg font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Task Create / Edit Modal */}
      <TaskFormModal
        isOpen={isTaskModalOpen}
        initialTask={editingTask}
        isLoading={isMutating}
        onClose={() => setIsTaskModalOpen(false)}
        onSubmit={handleSaveTask}
      />

      {/* Assign Task Modal */}
      <AssignTaskModal
        isOpen={isAssignModalOpen}
        task={assigningTask}
        isLoading={isMutating}
        onClose={() => setIsAssignModalOpen(false)}
        onSubmit={handleSaveAssign}
      />

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        title="Delete Task"
        message={`Are you sure you want to delete "${deletingTask?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Task"
        isDanger={true}
        isLoading={isMutating}
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsDeleteModalOpen(false)}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
