import React from 'react';
import type { Task } from '../../types/task';
import { CheckCircle, Edit, Trash2, UserPlus, Calendar, AlertCircle } from 'lucide-react';

interface TaskTableProps {
  tasks: Task[];
  onComplete: (task: Task) => void;
  onAssign: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export const TaskTable: React.FC<TaskTableProps> = ({
  tasks,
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

  const isOverdue = (task: Task) => {
    if (!task.dueDate || task.status === 'done') return false;
    return new Date(task.dueDate) < new Date();
  };

  return (
    <div className="overflow-x-auto bg-white rounded-xl border border-slate-200 shadow-2xs">
      <table className="w-full text-left border-collapse text-sm">
        <thead>
          <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <th className="py-3.5 px-4">Task</th>
            <th className="py-3.5 px-4">Priority</th>
            <th className="py-3.5 px-4">Status</th>
            <th className="py-3.5 px-4">Assignee</th>
            <th className="py-3.5 px-4">Due Date</th>
            <th className="py-3.5 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 text-slate-700">
          {tasks.map((task) => {
            const overdue = isOverdue(task);
            return (
              <tr key={task.id} className="hover:bg-slate-50/60 transition-colors">
                <td className="py-4 px-4 font-medium text-slate-900">
                  <div className="flex flex-col">
                    <span className={`text-base font-semibold ${task.status === 'done' ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                      {task.title}
                    </span>
                    {task.description && (
                      <span className="text-xs text-slate-500 mt-0.5 line-clamp-1">{task.description}</span>
                    )}
                  </div>
                </td>

                <td className="py-4 px-4 whitespace-nowrap">{getPriorityBadge(task.priority)}</td>

                <td className="py-4 px-4 whitespace-nowrap">{getStatusBadge(task.status)}</td>

                <td className="py-4 px-4 whitespace-nowrap font-medium text-slate-800">
                  {task.assignee ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs">
                      <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                      {task.assignee}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400 italic">Unassigned</span>
                  )}
                </td>

                <td className="py-4 px-4 whitespace-nowrap text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{formatDate(task.dueDate)}</span>
                    {overdue && (
                      <span className="inline-flex items-center gap-1 text-rose-600 font-semibold ml-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Overdue
                      </span>
                    )}
                  </div>
                </td>

                <td className="py-4 px-4 whitespace-nowrap text-right">
                  <div className="flex items-center justify-end gap-1">
                    {task.status !== 'done' && (
                      <button
                        onClick={() => onComplete(task)}
                        className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                        title="Mark Complete"
                        aria-label="Complete task"
                      >
                        <CheckCircle className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      onClick={() => onAssign(task)}
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                      title="Assign Task"
                      aria-label="Assign task"
                    >
                      <UserPlus className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => onEdit(task)}
                      className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      title="Edit Task"
                      aria-label="Edit task"
                    >
                      <Edit className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => onDelete(task)}
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                      title="Delete Task"
                      aria-label="Delete task"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
