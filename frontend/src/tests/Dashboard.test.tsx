import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Dashboard } from '../pages/Dashboard';
import { taskApi } from '../services/taskApi';
import type { Task } from '../types/task';

vi.mock('../services/taskApi', () => ({
  taskApi: {
    getTasks: vi.fn(),
    getStats: vi.fn(),
    createTask: vi.fn(),
    updateTask: vi.fn(),
    deleteTask: vi.fn(),
    completeTask: vi.fn(),
    assignTask: vi.fn(),
  },
}));

// ResizeObserver mock for Recharts
(globalThis as any).ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

describe('Dashboard Component Tests', () => {
  const mockTasks: Task[] = [
    {
      id: 'task-1',
      title: 'Fix API Bug',
      description: 'Fix pagination bug',
      status: 'todo',
      priority: 'high',
      dueDate: '2026-12-31T00:00:00.000Z',
      completedAt: null,
      createdAt: '2026-01-01T00:00:00.000Z',
      assignee: 'Naina',
    },
    {
      id: 'task-2',
      title: 'Write Docs',
      description: 'Update README',
      status: 'done',
      priority: 'medium',
      dueDate: null,
      completedAt: '2026-01-02T00:00:00.000Z',
      createdAt: '2026-01-01T00:00:00.000Z',
      assignee: null,
    },
  ];

  const mockStats = {
    todo: 1,
    in_progress: 0,
    done: 1,
    overdue: 0,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(taskApi.getTasks).mockResolvedValue(mockTasks);
    vi.mocked(taskApi.getStats).mockResolvedValue(mockStats);
  });

  it('renders task management header, stats, and task list', async () => {
    render(<Dashboard />);

    expect(screen.getByText(/Fetching tasks from server.../i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getAllByText('Fix API Bug').length).toBeGreaterThan(0);
      expect(screen.getAllByText('Write Docs').length).toBeGreaterThan(0);
    });

    expect(screen.getByText('Total Tasks')).toBeInTheDocument();
    expect(screen.getAllByText('Completed').length).toBeGreaterThan(0);
  });

  it('displays empty state when no tasks are returned', async () => {
    vi.mocked(taskApi.getTasks).mockResolvedValue([]);
    vi.mocked(taskApi.getStats).mockResolvedValue({ todo: 0, in_progress: 0, done: 0, overdue: 0 });

    render(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText('No tasks found')).toBeInTheDocument();
    });
  });

  it('displays error state when task fetching fails', async () => {
    vi.mocked(taskApi.getTasks).mockRejectedValue(new Error('Network error'));

    render(<Dashboard />);

    await waitFor(() => {
      expect(screen.getByText('Network error')).toBeInTheDocument();
    });
  });

  it('opens task creation modal and validates title', async () => {
    const user = userEvent.setup();
    render(<Dashboard />);

    await waitFor(() => {
      expect(screen.getAllByText('Fix API Bug').length).toBeGreaterThan(0);
    });

    const newTaskButtons = screen.getAllByRole('button', { name: /new task/i });
    await user.click(newTaskButtons[0]);

    expect(screen.getByText('Create New Task')).toBeInTheDocument();

    const submitButton = screen.getByRole('button', { name: /create task/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Title is required')).toBeInTheDocument();
    });
  });

  it('opens assign task modal and triggers assignTask API', async () => {
    const user = userEvent.setup();
    vi.mocked(taskApi.assignTask).mockResolvedValue({
      ...mockTasks[0],
      assignee: 'Rahul',
    });

    render(<Dashboard />);

    await waitFor(() => {
      expect(screen.getAllByText('Fix API Bug').length).toBeGreaterThan(0);
    });

    const assignButtons = screen.getAllByLabelText(/assign task/i);
    await user.click(assignButtons[0]);

    expect(screen.getByRole('heading', { name: 'Assign Task' })).toBeInTheDocument();

    const assigneeInput = screen.getByPlaceholderText(/e.g. Naina/i);
    await user.clear(assigneeInput);
    await user.type(assigneeInput, 'Rahul');

    const submitButtons = screen.getAllByRole('button');
    const submitBtn = submitButtons.find((btn) => btn.getAttribute('type') === 'submit' && btn.textContent?.includes('Assign Task'));
    expect(submitBtn).toBeDefined();

    if (submitBtn) {
      await user.click(submitBtn);
    }

    await waitFor(() => {
      expect(taskApi.assignTask).toHaveBeenCalledWith('task-1', 'Rahul');
    });
  });

  it('triggers completeTask API when complete button is clicked', async () => {
    const user = userEvent.setup();
    vi.mocked(taskApi.completeTask).mockResolvedValue({
      ...mockTasks[0],
      status: 'done',
    });

    render(<Dashboard />);

    await waitFor(() => {
      expect(screen.getAllByText('Fix API Bug').length).toBeGreaterThan(0);
    });

    const completeButtons = screen.getAllByLabelText(/complete task/i);
    await user.click(completeButtons[0]);

    await waitFor(() => {
      expect(taskApi.completeTask).toHaveBeenCalledWith('task-1');
    });
  });
});
