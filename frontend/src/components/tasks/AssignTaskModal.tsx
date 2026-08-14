import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { assignSchema } from '../../utils/validators';
import type { AssignFormData } from '../../utils/validators';
import type { Task } from '../../types/task';
import { X, UserCheck } from 'lucide-react';

interface AssignTaskModalProps {
  isOpen: boolean;
  task: Task | null;
  isLoading?: boolean;
  onClose: () => void;
  onSubmit: (id: string, assignee: string) => void;
}

export const AssignTaskModal: React.FC<AssignTaskModalProps> = ({
  isOpen,
  task,
  isLoading = false,
  onClose,
  onSubmit,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AssignFormData>({
    resolver: zodResolver(assignSchema),
    defaultValues: {
      assignee: '',
    },
  });

  useEffect(() => {
    if (task) {
      reset({
        assignee: task.assignee || '',
      });
    }
  }, [task, reset, isOpen]);

  if (!isOpen || !task) return null;

  const onFormSubmit = (data: AssignFormData) => {
    onSubmit(task.id, data.assignee);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-100">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">Assign Task</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-slate-600 mb-4">
          Assign task <span className="font-semibold text-slate-900">"{task.title}"</span> to a team member.
        </p>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Assignee Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              {...register('assignee')}
              placeholder="e.g. Naina"
              className={`w-full px-3 py-2 border rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 ${
                errors.assignee ? 'border-rose-500 bg-rose-50/30' : 'border-slate-300'
              }`}
            />
            {errors.assignee && (
              <p className="mt-1 text-xs text-rose-600 font-medium">{errors.assignee.message}</p>
            )}
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2 cursor-pointer shadow-xs"
            >
              {isLoading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
              Assign Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
