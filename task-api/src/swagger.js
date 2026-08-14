const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Task Manager REST API',
      version: '1.0.0',
      description: 'Production-grade Task Management API with full Swagger/OpenAPI documentation.',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development Server',
      },
    ],
    components: {
      schemas: {
        Task: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid', example: 'd3b07384-d113-424a-8000-34537b83c500' },
            title: { type: 'string', example: 'Fix API bug' },
            description: { type: 'string', example: 'Fix pagination off-by-one bug' },
            status: { type: 'string', enum: ['todo', 'in_progress', 'done'], example: 'todo' },
            priority: { type: 'string', enum: ['low', 'medium', 'high'], example: 'high' },
            dueDate: { type: 'string', format: 'date-time', nullable: true, example: '2026-12-31T23:59:59.000Z' },
            completedAt: { type: 'string', format: 'date-time', nullable: true, example: null },
            createdAt: { type: 'string', format: 'date-time', example: '2026-08-14T22:00:00.000Z' },
            assignee: { type: 'string', nullable: true, example: 'Naina' },
          },
        },
        CreateTaskRequest: {
          type: 'object',
          required: ['title'],
          properties: {
            title: { type: 'string', example: 'Write unit tests' },
            description: { type: 'string', example: 'Coverage target 80%+' },
            status: { type: 'string', enum: ['todo', 'in_progress', 'done'], example: 'todo' },
            priority: { type: 'string', enum: ['low', 'medium', 'high'], example: 'medium' },
            dueDate: { type: 'string', format: 'date-time', example: '2026-12-31T00:00:00.000Z' },
            assignee: { type: 'string', example: 'Rahul' },
          },
        },
        UpdateTaskRequest: {
          type: 'object',
          properties: {
            title: { type: 'string', example: 'Updated title' },
            description: { type: 'string', example: 'Updated description' },
            status: { type: 'string', enum: ['todo', 'in_progress', 'done'], example: 'in_progress' },
            priority: { type: 'string', enum: ['low', 'medium', 'high'], example: 'high' },
            dueDate: { type: 'string', format: 'date-time', example: '2026-12-31T00:00:00.000Z' },
            assignee: { type: 'string', example: 'Naina' },
          },
        },
        AssignTaskRequest: {
          type: 'object',
          required: ['assignee'],
          properties: {
            assignee: { type: 'string', example: 'Naina' },
          },
        },
        TaskStats: {
          type: 'object',
          properties: {
            todo: { type: 'integer', example: 5 },
            in_progress: { type: 'integer', example: 2 },
            done: { type: 'integer', example: 10 },
            overdue: { type: 'integer', example: 1 },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            error: { type: 'string', example: 'Task not found' },
          },
        },
        HealthResponse: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'ok' },
            service: { type: 'string', example: 'task-api' },
            timestamp: { type: 'string', format: 'date-time', example: '2026-08-14T23:00:00.000Z' },
            uptime: { type: 'number', example: 120.45 },
          },
        },
        ReadinessResponse: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'ready' },
            service: { type: 'string', example: 'task-api' },
          },
        },
      },
    },
  },
  apis: [], // We define path docs in the spec directly below
};

const swaggerSpec = swaggerJsdoc(options);

swaggerSpec.paths = {
  '/health': {
    get: {
      summary: 'Liveness health check endpoint',
      description: 'Returns process health status and timestamp.',
      responses: {
        '200': {
          description: 'Server is healthy',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/HealthResponse' },
            },
          },
        },
      },
    },
  },
  '/ready': {
    get: {
      summary: 'Readiness check endpoint',
      description: 'Confirms application has initialized and is ready for traffic.',
      responses: {
        '200': {
          description: 'Server is ready',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ReadinessResponse' },
            },
          },
        },
      },
    },
  },
  '/tasks': {
    get: {
      summary: 'List all tasks',
      description: 'Retrieves all tasks with optional status filtering and 1-indexed pagination.',
      parameters: [
        {
          name: 'status',
          in: 'query',
          schema: { type: 'string', enum: ['todo', 'in_progress', 'done'] },
          description: 'Filter by task status',
        },
        {
          name: 'page',
          in: 'query',
          schema: { type: 'integer', default: 1 },
          description: '1-indexed page number',
        },
        {
          name: 'limit',
          in: 'query',
          schema: { type: 'integer', default: 10 },
          description: 'Number of items per page',
        },
      ],
      responses: {
        '200': {
          description: 'A list of tasks',
          content: {
            'application/json': {
              schema: {
                type: 'array',
                items: { $ref: '#/components/schemas/Task' },
              },
            },
          },
        },
      },
    },
    post: {
      summary: 'Create a new task',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/CreateTaskRequest' },
          },
        },
      },
      responses: {
        '201': {
          description: 'Task created successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Task' },
            },
          },
        },
        '400': {
          description: 'Validation error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
            },
          },
        },
      },
    },
  },
  '/tasks/stats': {
    get: {
      summary: 'Get task statistics',
      description: 'Returns task counts grouped by status and overdue count.',
      responses: {
        '200': {
          description: 'Task statistics',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/TaskStats' },
            },
          },
        },
      },
    },
  },
  '/tasks/{id}': {
    put: {
      summary: 'Update a task',
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          description: 'Task ID',
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/UpdateTaskRequest' },
          },
        },
      },
      responses: {
        '200': {
          description: 'Task updated successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Task' },
            },
          },
        },
        '400': {
          description: 'Validation error',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
            },
          },
        },
        '404': {
          description: 'Task not found',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
            },
          },
        },
      },
    },
    delete: {
      summary: 'Delete a task',
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          description: 'Task ID',
        },
      ],
      responses: {
        '204': {
          description: 'Task deleted successfully',
        },
        '404': {
          description: 'Task not found',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
            },
          },
        },
      },
    },
  },
  '/tasks/{id}/complete': {
    patch: {
      summary: 'Mark task as complete',
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          description: 'Task ID',
        },
      ],
      responses: {
        '200': {
          description: 'Task completed successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Task' },
            },
          },
        },
        '404': {
          description: 'Task not found',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
            },
          },
        },
      },
    },
  },
  '/tasks/{id}/assign': {
    patch: {
      summary: 'Assign task to a user',
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string' },
          description: 'Task ID',
        },
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/AssignTaskRequest' },
          },
        },
      },
      responses: {
        '200': {
          description: 'Task assigned successfully',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Task' },
            },
          },
        },
        '400': {
          description: 'Validation error (missing/empty/whitespace/invalid assignee type)',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
            },
          },
        },
        '404': {
          description: 'Task not found',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
            },
          },
        },
      },
    },
  },
};

module.exports = swaggerSpec;
