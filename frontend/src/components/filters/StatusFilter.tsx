import React from 'react';
import { Filter } from 'lucide-react';

interface StatusFilterProps {
  selectedStatus: string;
  onStatusChange: (status: string) => void;
}

export const StatusFilter: React.FC<StatusFilterProps> = ({ selectedStatus, onStatusChange }) => {
  return (
    <div className="flex items-center gap-2">
      <Filter className="w-4 h-4 text-slate-400" />
      <select
        value={selectedStatus}
        onChange={(e) => onStatusChange(e.target.value)}
        className="bg-white border border-slate-300 text-slate-700 text-sm rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer"
        aria-label="Filter tasks by status"
      >
        <option value="all">All Statuses</option>
        <option value="todo">Pending (Todo)</option>
        <option value="in_progress">In Progress</option>
        <option value="done">Completed</option>
      </select>
    </div>
  );
};
