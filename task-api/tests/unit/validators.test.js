const { validateCreateTask, validateUpdateTask, validateAssignTask } = require('../../src/utils/validators');

describe('validators unit tests', () => {
  describe('validateCreateTask', () => {
    it('returns null for valid payload with all fields', () => {
      const valid = {
        title: 'Task 1',
        description: 'Desc',
        status: 'todo',
        priority: 'high',
        dueDate: '2026-12-31T00:00:00.000Z',
      };
      expect(validateCreateTask(valid)).toBeNull();
    });

    it('returns null for minimal valid payload', () => {
      expect(validateCreateTask({ title: 'Minimal Task' })).toBeNull();
    });

    it('returns error when title is missing, not a string, or empty/whitespace', () => {
      expect(validateCreateTask({})).toBe('title is required and must be a non-empty string');
      expect(validateCreateTask({ title: 123 })).toBe('title is required and must be a non-empty string');
      expect(validateCreateTask({ title: '' })).toBe('title is required and must be a non-empty string');
      expect(validateCreateTask({ title: '   ' })).toBe('title is required and must be a non-empty string');
    });

    it('returns error when status is invalid', () => {
      expect(validateCreateTask({ title: 'Task', status: 'invalid_status' })).toBe(
        'status must be one of: todo, in_progress, done'
      );
      expect(validateCreateTask({ title: 'Task', status: '' })).toBe(
        'status must be one of: todo, in_progress, done'
      );
    });

    it('returns error when priority is invalid', () => {
      expect(validateCreateTask({ title: 'Task', priority: 'urgent' })).toBe(
        'priority must be one of: low, medium, high'
      );
      expect(validateCreateTask({ title: 'Task', priority: '' })).toBe(
        'priority must be one of: low, medium, high'
      );
    });

    it('returns error when dueDate is invalid date string', () => {
      expect(validateCreateTask({ title: 'Task', dueDate: 'not-a-date' })).toBe(
        'dueDate must be a valid ISO date string'
      );
      expect(validateCreateTask({ title: 'Task', dueDate: '' })).toBe(
        'dueDate must be a valid ISO date string'
      );
    });
  });

  describe('validateUpdateTask', () => {
    it('returns null for valid update payload', () => {
      expect(validateUpdateTask({ title: 'Updated Title', status: 'in_progress', priority: 'low' })).toBeNull();
    });

    it('returns null for empty object update payload', () => {
      expect(validateUpdateTask({})).toBeNull();
    });

    it('returns error when title is invalid type or empty/whitespace', () => {
      expect(validateUpdateTask({ title: '' })).toBe('title must be a non-empty string');
      expect(validateUpdateTask({ title: '  ' })).toBe('title must be a non-empty string');
      expect(validateUpdateTask({ title: 123 })).toBe('title must be a non-empty string');
    });

    it('returns error when status is invalid', () => {
      expect(validateUpdateTask({ status: 'wrong' })).toBe('status must be one of: todo, in_progress, done');
      expect(validateUpdateTask({ status: '' })).toBe('status must be one of: todo, in_progress, done');
    });

    it('returns error when priority is invalid', () => {
      expect(validateUpdateTask({ priority: 'super' })).toBe('priority must be one of: low, medium, high');
      expect(validateUpdateTask({ priority: '' })).toBe('priority must be one of: low, medium, high');
    });

    it('returns error when dueDate is invalid', () => {
      expect(validateUpdateTask({ dueDate: 'invalid-date' })).toBe('dueDate must be a valid ISO date string');
      expect(validateUpdateTask({ dueDate: '' })).toBe('dueDate must be a valid ISO date string');
    });
  });

  describe('validateAssignTask', () => {
    it('returns null for valid assignee string', () => {
      expect(validateAssignTask({ assignee: 'Naina' })).toBeNull();
    });

    it('returns error when assignee is missing or empty or whitespace', () => {
      expect(validateAssignTask({})).toBe('assignee is required and must be a non-empty string');
      expect(validateAssignTask({ assignee: '' })).toBe('assignee is required and must be a non-empty string');
      expect(validateAssignTask({ assignee: '   ' })).toBe('assignee is required and must be a non-empty string');
    });

    it('returns error when assignee is non-string', () => {
      expect(validateAssignTask({ assignee: 123 })).toBe('assignee is required and must be a non-empty string');
      expect(validateAssignTask({ assignee: null })).toBe('assignee is required and must be a non-empty string');
    });
  });
});
