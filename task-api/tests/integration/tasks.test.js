const request = require('supertest');
const app = require('../../src/app');
const taskService = require('../../src/services/taskService');

describe('Task API Integration Tests', () => {
  beforeEach(() => {
    taskService._reset();
  });

  describe('GET /health', () => {
    it('returns 200 OK and health status object', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
      expect(res.body.service).toBe('task-api');
      expect(res.body).toHaveProperty('timestamp');
      expect(res.body).toHaveProperty('uptime');
    });
  });

  describe('GET /ready', () => {
    it('returns 200 OK and readiness status object', async () => {
      const res = await request(app).get('/ready');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ready');
      expect(res.body.service).toBe('task-api');
    });
  });

  describe('GET /api-docs', () => {
    it('serves Swagger UI HTML documentation', async () => {
      const res = await request(app).get('/api-docs/');
      expect(res.status).toBe(200);
      expect(res.text).toContain('swagger');
    });
  });

  describe('GET /tasks', () => {
    it('returns empty array when no tasks exist', async () => {
      const res = await request(app).get('/tasks');
      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('returns list of tasks', async () => {
      taskService.create({ title: 'Task 1' });
      taskService.create({ title: 'Task 2' });

      const res = await request(app).get('/tasks');
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
    });

    it('filters tasks by status', async () => {
      taskService.create({ title: 'Task Todo', status: 'todo' });
      taskService.create({ title: 'Task Done', status: 'done' });

      const res = await request(app).get('/tasks?status=todo');
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].title).toBe('Task Todo');
    });

    it('paginates tasks correctly on page 1', async () => {
      for (let i = 1; i <= 15; i++) {
        taskService.create({ title: `Task ${i}` });
      }

      const res = await request(app).get('/tasks?page=1&limit=10');
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(10);
      expect(res.body[0].title).toBe('Task 1');
      expect(res.body[9].title).toBe('Task 10');
    });

    it('supports combining status filter and pagination', async () => {
      for (let i = 1; i <= 15; i++) {
        taskService.create({ title: `Todo ${i}`, status: 'todo' });
      }
      taskService.create({ title: 'Done Task', status: 'done' });

      const res = await request(app).get('/tasks?status=todo&page=1&limit=5');
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(5);
      expect(res.body[0].title).toBe('Todo 1');
      expect(res.body[4].title).toBe('Todo 5');
    });
  });

  describe('POST /tasks', () => {
    it('creates a task with valid payload', async () => {
      const payload = {
        title: 'New Task',
        description: 'New Desc',
        priority: 'high',
        status: 'todo',
        dueDate: '2026-12-31T23:59:59.000Z',
      };

      const res = await request(app).post('/tasks').send(payload);
      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.title).toBe('New Task');
      expect(res.body.description).toBe('New Desc');
      expect(res.body.priority).toBe('high');
      expect(res.body.status).toBe('todo');
      expect(res.body.assignee).toBeNull();
    });

    it('returns 400 when title is missing or empty string or whitespace', async () => {
      const res1 = await request(app).post('/tasks').send({});
      expect(res1.status).toBe(400);

      const res2 = await request(app).post('/tasks').send({ title: '' });
      expect(res2.status).toBe(400);

      const res3 = await request(app).post('/tasks').send({ title: '   ' });
      expect(res3.status).toBe(400);
    });

    it('returns 400 when priority or status or dueDate is invalid', async () => {
      const res1 = await request(app).post('/tasks').send({ title: 'T', priority: 'invalid' });
      expect(res1.status).toBe(400);

      const res2 = await request(app).post('/tasks').send({ title: 'T', status: 'invalid' });
      expect(res2.status).toBe(400);

      const res3 = await request(app).post('/tasks').send({ title: 'T', dueDate: 'invalid-date' });
      expect(res3.status).toBe(400);
    });
  });

  describe('PUT /tasks/:id', () => {
    it('updates an existing task', async () => {
      const task = taskService.create({ title: 'Initial' });
      const res = await request(app).put(`/tasks/${task.id}`).send({ title: 'Updated' });

      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Updated');
    });

    it('returns 404 for non-existent task ID', async () => {
      const res = await request(app).put('/tasks/non-existent-id').send({ title: 'Updated' });
      expect(res.status).toBe(404);
    });

    it('returns 400 for invalid update payload', async () => {
      const task = taskService.create({ title: 'Initial' });
      const res = await request(app).put(`/tasks/${task.id}`).send({ title: '' });
      expect(res.status).toBe(400);
    });
  });

  describe('DELETE /tasks/:id', () => {
    it('deletes existing task and returns 204', async () => {
      const task = taskService.create({ title: 'To Delete' });
      const res = await request(app).delete(`/tasks/${task.id}`);
      expect(res.status).toBe(204);

      const fetch = await request(app).get('/tasks');
      expect(fetch.body).toHaveLength(0);
    });

    it('returns 404 for non-existent task ID', async () => {
      const res = await request(app).delete('/tasks/non-existent-id');
      expect(res.status).toBe(404);
    });
  });

  describe('PATCH /tasks/:id/complete', () => {
    it('completes task and preserves high priority', async () => {
      const task = taskService.create({ title: 'High Priority', priority: 'high' });
      const res = await request(app).patch(`/tasks/${task.id}/complete`);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('done');
      expect(res.body.priority).toBe('high');
      expect(res.body.completedAt).toBeDefined();
    });

    it('returns 404 for non-existent task ID', async () => {
      const res = await request(app).patch('/tasks/non-existent-id/complete');
      expect(res.status).toBe(404);
    });
  });

  describe('PATCH /tasks/:id/assign', () => {
    it('assigns task to a user when given valid payload', async () => {
      const task = taskService.create({ title: 'Unassigned Task' });
      const res = await request(app).patch(`/tasks/${task.id}/assign`).send({ assignee: 'Naina' });

      expect(res.status).toBe(200);
      expect(res.body.id).toBe(task.id);
      expect(res.body.assignee).toBe('Naina');
    });

    it('re-assigns an already assigned task to a new user', async () => {
      const task = taskService.create({ title: 'Task' });
      taskService.assignTask(task.id, 'Alice');

      const res = await request(app).patch(`/tasks/${task.id}/assign`).send({ assignee: 'Bob' });
      expect(res.status).toBe(200);
      expect(res.body.assignee).toBe('Bob');
    });

    it('returns 400 for missing, empty, or whitespace assignee', async () => {
      const task = taskService.create({ title: 'Task' });

      const res1 = await request(app).patch(`/tasks/${task.id}/assign`).send({});
      expect(res1.status).toBe(400);

      const res2 = await request(app).patch(`/tasks/${task.id}/assign`).send({ assignee: '' });
      expect(res2.status).toBe(400);

      const res3 = await request(app).patch(`/tasks/${task.id}/assign`).send({ assignee: '   ' });
      expect(res3.status).toBe(400);
    });

    it('returns 400 for non-string assignee type', async () => {
      const task = taskService.create({ title: 'Task' });

      const res1 = await request(app).patch(`/tasks/${task.id}/assign`).send({ assignee: 123 });
      expect(res1.status).toBe(400);

      const res2 = await request(app).patch(`/tasks/${task.id}/assign`).send({ assignee: null });
      expect(res2.status).toBe(400);
    });

    it('returns 404 for non-existent task ID', async () => {
      const res = await request(app).patch('/tasks/non-existent-id/assign').send({ assignee: 'Naina' });
      expect(res.status).toBe(404);
    });
  });

  describe('GET /tasks/stats', () => {
    it('returns task stats', async () => {
      taskService.create({ title: 'T1', status: 'todo' });
      taskService.create({ title: 'T2', status: 'done' });

      const res = await request(app).get('/tasks/stats');
      expect(res.status).toBe(200);
      expect(res.body.todo).toBe(1);
      expect(res.body.done).toBe(1);
      expect(res.body.overdue).toBe(0);
    });

    it('returns zero counts for empty store', async () => {
      const res = await request(app).get('/tasks/stats');
      expect(res.status).toBe(200);
      expect(res.body).toEqual({ todo: 0, in_progress: 0, done: 0, overdue: 0 });
    });
  });
});
