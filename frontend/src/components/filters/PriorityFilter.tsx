import React from 'react';

interface PriorityFilterProps {
  selectedPriority: string;
  onPriorityChange: (priority: string) => void;
}

export const PriorityFilter: React.FC<PriorityFilterProps> = ({
  selectedPriority,
  onPriorityChange,
}) => {
  return (
    <select
      value={selectedPriority}
      onChange={(e) => onPriorityChange(e.target.value)}
      className="bg-white border border-slate-300 text-slate-700 text-sm rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer"
      aria-label="Filter tasks by priority"
    >
      <option value="all">All Priorities</option>
      <option value="high">High Priority</option>
      <option value="medium">Medium Priority</option>
      <option value="low">Low Priority</option>
    </select>
  );
};
