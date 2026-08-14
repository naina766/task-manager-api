import React from 'react';
import type { TaskStats } from '../../types/task';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

interface TaskStatisticsProps {
  stats: TaskStats | null;
}

export const TaskStatistics: React.FC<TaskStatisticsProps> = ({ stats }) => {
  if (!stats) return null;

  const data = [
    { name: 'Pending', count: stats.todo, color: '#f59e0b' },
    { name: 'In Progress', count: stats.in_progress, color: '#2563eb' },
    { name: 'Completed', count: stats.done, color: '#16a34a' },
    { name: 'Overdue', count: stats.overdue, color: '#dc2626' },
  ];

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs mb-6">
      <h3 className="text-sm font-semibold text-slate-800 uppercase tracking-wider mb-4">
        Task Distribution Overview
      </h3>
      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
              cursor={{ fill: 'rgba(241, 245, 249, 0.6)' }}
            />
            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
