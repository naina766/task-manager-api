import { z } from 'zod';

export const taskSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .refine((val) => val.trim().length > 0, { message: 'Title cannot be empty or whitespace only' }),
  description: z.string().optional(),
  status: z.enum(['todo', 'in_progress', 'done']),
  priority: z.enum(['low', 'medium', 'high']),
  dueDate: z
    .string()
    .nullable()
    .optional()
    .refine((val) => !val || !isNaN(Date.parse(val)), {
      message: 'Due date must be a valid date',
    }),
  assignee: z.string().nullable().optional(),
});

export const assignSchema = z.object({
  assignee: z
    .string()
    .min(1, 'Assignee name is required')
    .refine((val) => val.trim().length > 0, { message: 'Assignee name cannot be empty or whitespace only' }),
});

export type TaskFormData = z.infer<typeof taskSchema>;
export type AssignFormData = z.infer<typeof assignSchema>;
