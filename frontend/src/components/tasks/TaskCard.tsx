import React from 'react';
import type { Task } from '../../types/task';
import { CheckCircle, Edit, Trash2, UserPlus, Calendar, AlertCircle } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onComplete: (task: Task) => void;
  onAssign: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onComplete,
  onAssign,
  onEdit,
  onDelete,
}) => {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'done':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">Completed</span>;
      case 'in_progress':
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-200">In Progress</span>;
      default:
        return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-50 text-amber-700 border border-amber-200">Pending</span>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return <span className="px-2 py-0.5 text-xs font-medium rounded-md bg-rose-50 text-rose-700 border border-rose-200">High</span>;
      case 'medium':
        return <span className="px-2 py-0.5 text-xs font-medium rounded-md bg-amber-50 text-amber-700 border border-amber-200">Medium</span>;
      default:
        return <span className="px-2 py-0.5 text-xs font-medium rounded-md bg-slate-100 text-slate-700 border border-slate-200">Low</span>;
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const isOverdue = !task.dueDate || task.status === 'done' ? false : new Date(task.dueDate) < new Date();

  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
      <div className="flex items-start justify-between gap-2">
        <h4 className={`font-bold text-slate-900 text-base ${task.status === 'done' ? 'line-through text-slate-400' : ''}`}>
          {task.title}
        </h4>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {getPriorityBadge(task.priority)}
          {getStatusBadge(task.status)}
        </div>
      </div>

      {task.description && (
        <p className="text-xs text-slate-600 line-clamp-2">{task.description}</p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span>Assignee:</span>
          {task.assignee ? (
            <span className="font-semibold text-slate-800 px-2 py-0.5 bg-slate-100 rounded-md">
              {task.assignee}
            </span>
          ) : (
            <span className="italic text-slate-400">Unassigned</span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>{formatDate(task.dueDate)}</span>
          {isOverdue && <AlertCircle className="w-3.5 h-3.5 text-rose-600 ml-1" />}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
        {task.status !== 'done' && (
          <button
            onClick={() => onComplete(task)}
            className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            <CheckCircle className="w-3.5 h-3.5" />
            Complete
          </button>
        )}

        <button
          onClick={() => onAssign(task)}
          className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
        >
          <UserPlus className="w-3.5 h-3.5" />
          Assign
        </button>

        <button
          onClick={() => onEdit(task)}
          className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
        >
          <Edit className="w-4 h-4" />
        </button>

        <button
          onClick={() => onDelete(task)}
          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
