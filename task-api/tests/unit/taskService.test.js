const taskService = require('../../src/services/taskService');

describe('taskService unit tests', () => {
  beforeEach(() => {
    taskService._reset();
  });

  describe('create and getAll', () => {
    it('creates a task with default values and retrieves it', () => {
      const task = taskService.create({ title: 'Test Task' });
      expect(task).toHaveProperty('id');
      expect(task.title).toBe('Test Task');
      expect(task.description).toBe('');
      expect(task.status).toBe('todo');
      expect(task.priority).toBe('medium');
      expect(task.dueDate).toBeNull();
      expect(task.completedAt).toBeNull();
      expect(task.assignee).toBeNull();
      expect(task.createdAt).toBeDefined();

      const all = taskService.getAll();
      expect(all).toHaveLength(1);
      expect(all[0]).toEqual(task);
    });

    it('creates a task with custom fields', () => {
      const task = taskService.create({
        title: 'Detailed Task',
        description: 'Detailed Desc',
        status: 'in_progress',
        priority: 'high',
        dueDate: '2026-12-31T00:00:00.000Z',
      });
      expect(task.description).toBe('Detailed Desc');
      expect(task.status).toBe('in_progress');
      expect(task.priority).toBe('high');
      expect(task.dueDate).toBe('2026-12-31T00:00:00.000Z');
    });
  });

  describe('findById', () => {
    it('returns task when matching ID exists', () => {
      const created = taskService.create({ title: 'Task 1' });
      const found = taskService.findById(created.id);
      expect(found).toEqual(created);
    });

    it('returns undefined when task is not found', () => {
      expect(taskService.findById('non-existent-id')).toBeUndefined();
    });
  });

  describe('getByStatus', () => {
    it('returns tasks that strictly match the given status', () => {
      taskService.create({ title: 'Task 1', status: 'todo' });
      taskService.create({ title: 'Task 2', status: 'in_progress' });
      taskService.create({ title: 'Task 3', status: 'done' });

      const todoTasks = taskService.getByStatus('todo');
      expect(todoTasks).toHaveLength(1);
      expect(todoTasks[0].title).toBe('Task 1');

      const doneTasks = taskService.getByStatus('done');
      expect(doneTasks).toHaveLength(1);
      expect(doneTasks[0].title).toBe('Task 3');
    });

    it('does not match status substrings (testing strict equality)', () => {
      taskService.create({ title: 'Task Todo', status: 'todo' });
      taskService.create({ title: 'Task Done', status: 'done' });

      // Searching for "do" shouldn't match "todo" or "done" if strict equality is enforced
      const doTasks = taskService.getByStatus('do');
      expect(doTasks).toHaveLength(0);
    });
  });

  describe('getPaginated', () => {
    it('returns 1-indexed paginated tasks correctly', () => {
      for (let i = 1; i <= 15; i++) {
        taskService.create({ title: `Task ${i}` });
      }

      const page1 = taskService.getPaginated(1, 10);
      expect(page1).toHaveLength(10);
      expect(page1[0].title).toBe('Task 1');
      expect(page1[9].title).toBe('Task 10');

      const page2 = taskService.getPaginated(2, 10);
      expect(page2).toHaveLength(5);
      expect(page2[0].title).toBe('Task 11');
      expect(page2[4].title).toBe('Task 15');
    });
  });

  describe('getStats', () => {
    it('returns correct stats counts and overdue tasks', () => {
      taskService.create({ title: 'T1', status: 'todo' });
      taskService.create({ title: 'T2', status: 'in_progress' });
      taskService.create({ title: 'T3', status: 'done', dueDate: '2020-01-01T00:00:00.000Z' });
      taskService.create({ title: 'T4', status: 'todo', dueDate: '2020-01-01T00:00:00.000Z' }); // Overdue

      const stats = taskService.getStats();
      expect(stats).toEqual({
        todo: 2,
        in_progress: 1,
        done: 1,
        overdue: 1,
      });
    });

    it('returns zero counts when task store is empty', () => {
      expect(taskService.getStats()).toEqual({
        todo: 0,
        in_progress: 0,
        done: 0,
        overdue: 0,
      });
    });
  });

  describe('update', () => {
    it('updates existing task fields without altering ID or createdAt', () => {
      const task = taskService.create({ title: 'Original' });
      const updated = taskService.update(task.id, { title: 'Updated Title', priority: 'high' });

      expect(updated.title).toBe('Updated Title');
      expect(updated.priority).toBe('high');
      expect(updated.id).toBe(task.id);
      expect(updated.createdAt).toBe(task.createdAt);
    });

    it('returns null when updating non-existent task', () => {
      expect(taskService.update('invalid-id', { title: 'New' })).toBeNull();
    });
  });

  describe('remove', () => {
    it('deletes existing task and returns true', () => {
      const task = taskService.create({ title: 'To Delete' });
      expect(taskService.remove(task.id)).toBe(true);
      expect(taskService.getAll()).toHaveLength(0);
    });

    it('returns false when deleting non-existent task', () => {
      expect(taskService.remove('non-existent-id')).toBe(false);
    });
  });

  describe('completeTask', () => {
    it('marks task as done, sets completedAt, and preserves original priority', () => {
      const task = taskService.create({ title: 'High Priority Task', priority: 'high' });
      const completed = taskService.completeTask(task.id);

      expect(completed.status).toBe('done');
      expect(completed.priority).toBe('high');
      expect(completed.completedAt).toBeDefined();
    });

    it('returns null when task does not exist', () => {
      expect(taskService.completeTask('non-existent-id')).toBeNull();
    });
  });

  describe('assignTask', () => {
    it('assigns task to a user', () => {
      const task = taskService.create({ title: 'Task to assign' });
      const assigned = taskService.assignTask(task.id, 'Naina');

      expect(assigned.assignee).toBe('Naina');
      expect(taskService.findById(task.id).assignee).toBe('Naina');
    });

    it('returns null when assigning a non-existent task', () => {
      expect(taskService.assignTask('non-existent-id', 'Naina')).toBeNull();
    });
  });
});
