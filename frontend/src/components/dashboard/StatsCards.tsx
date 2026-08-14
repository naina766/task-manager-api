import React from 'react';
import type { TaskStats } from '../../types/task';
import { Clock, CheckCircle2, PlayCircle, AlertCircle, Layers } from 'lucide-react';

interface StatsCardsProps {
  stats: TaskStats | null;
  totalTasks: number;
}

export const StatsCards: React.FC<StatsCardsProps> = ({ stats, totalTasks }) => {
  const todoCount = stats?.todo ?? 0;
  const inProgressCount = stats?.in_progress ?? 0;
  const doneCount = stats?.done ?? 0;
  const overdueCount = stats?.overdue ?? 0;

  const cardData = [
    {
      title: 'Total Tasks',
      value: totalTasks,
      icon: Layers,
      color: 'text-slate-600',
      bg: 'bg-slate-100',
    },
    {
      title: 'Pending (Todo)',
      value: todoCount,
      icon: Clock,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
    },
    {
      title: 'In Progress',
      value: inProgressCount,
      icon: PlayCircle,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      title: 'Completed',
      value: doneCount,
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    {
      title: 'Overdue',
      value: overdueCount,
      icon: AlertCircle,
      color: 'text-rose-600',
      bg: 'bg-rose-50',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 my-6">
      {cardData.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs hover:shadow-xs transition-shadow"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                {card.title}
              </span>
              <div className={`p-2 rounded-lg ${card.bg} ${card.color}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900 tracking-tight">
              {card.value}
            </div>
          </div>
        );
      })}
    </div>
  );
};
